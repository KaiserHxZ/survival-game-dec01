// Mirelight: wire the marsh together — fixed-timestep loop, state, and input glue.

import { DAY_LENGTH, GOAL_DAYS } from './config.js';
import { hashSeed, mulberry32 } from './random.js';
import { generateWorld } from './world.js';
import { advanceClock, makeWeatherPattern } from './daynight.js';
import { makePlayer, updatePlayer } from './player.js';
import { updateGather, updateRespawns } from './gathering.js';
import { cookMeal, craft, eatFood, feedFire, updateFires } from './crafting.js';
import { playerAttack, spawnThreats, updateThreats } from './threats.js';
import { makeSounds } from './audio.js';
import { consumeClick, consumePressed, makeInput } from './input.js';
import { craftButtonRects, draw } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sounds = makeSounds();
const input = makeInput(canvas);

function seedFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('seed');
  const n = raw === null ? 1 : Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : hashSeed(raw);
}

export function createState(seed) {
  const rng = mulberry32(seed);
  const world = generateWorld(seed, rng);
  const state = {
    seed, rng, world,
    day: 1, dayTime: DAY_LENGTH * 0.06,
    weatherPattern: makeWeatherPattern(rng),
    player: makePlayer(world.camp.x + 40, world.camp.y + 50),
    threats: [], fires: [], builds: [], floats: [],
    spawnTimer: 7, gatheredTotal: 0, builtCount: 0,
    lanternBuilt: false, message: '', messageTimer: 0,
    over: false, won: false, screen: 'title',
    frozen: false, animT: 0, gatherNode: null, dawnCheck: false,
  };
  return state;
}

let state = createState(seedFromQuery());

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(state, shotName);
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function restart() {
  state = createState(seedFromQuery());
  if (shotName) stageShot(state, shotName);
  else state.screen = 'play';
}

function step(dt) {
  const pressed = consumePressed(input);
  const click = consumeClick(input);
  if (state.screen === 'title') {
    if (pressed.has('Enter') || click) {
      state.screen = 'play';
      sounds.unlock();
    }
    return;
  }
  if (state.over) {
    if (pressed.has('KeyR') || click) restart();
    return;
  }
  if (pressed.has('KeyM')) {
    const muted = sounds.toggleMute();
    state.message = muted ? 'Sound off' : 'Sound on';
    state.messageTimer = 1.2;
  }
  if (pressed.has('KeyR')) restart();
  // Crafting: keys 1-4, or a click on a craft button.
  const recipeIds = ['axe', 'campfire', 'shelter', 'lantern'];
  for (let i = 0; i < recipeIds.length; i += 1) {
    if (pressed.has(`Digit${i + 1}`) || pressed.has(`Numpad${i + 1}`)) craft(state, recipeIds[i], sounds);
  }
  if (click) {
    const rects = craftButtonRects(canvas.width, canvas.height);
    let onButton = false;
    for (const rect of rects) {
      if (click.x >= rect.x && click.x <= rect.x + rect.w && click.y >= rect.y && click.y <= rect.y + rect.h) {
        craft(state, rect.id, sounds);
        onButton = true;
      }
    }
    if (!onButton) input.attackQueued = true;
  }
  if (pressed.has('KeyF')) eatFood(state, sounds);
  if (pressed.has('KeyC')) cookMeal(state, sounds);
  if (pressed.has('KeyB')) feedFire(state, sounds);
  if (input.attackQueued) {
    input.attackQueued = false;
    playerAttack(state, sounds);
  }

  advanceClock(state, dt);
  if (state.dawnCheck) {
    state.dawnCheck = false;
    if (state.lanternBuilt && state.day > GOAL_DAYS) {
      state.over = true;
      state.won = true;
      state.screen = 'over';
      sounds.win();
      statusEl.textContent = 'Rescued: the boat saw your signal lantern at dawn.';
    }
  }
  updateFires(state, dt);
  updatePlayer(state, input, dt);
  updateGather(state, input, dt, sounds);
  updateRespawns(state, dt);
  spawnThreats(state, dt);
  updateThreats(state, dt, sounds);
  for (const f of state.floats) f.life -= dt;
  state.floats = state.floats.filter((f) => f.life > 0);
  state.messageTimer = Math.max(0, state.messageTimer - dt);
  if (state.over && !state.won) {
    state.screen = 'over';
    sounds.lose();
    statusEl.textContent = 'Game over: your light went out on the marsh.';
  }
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  if (!state.frozen) {
    state.animT += dt;
    accumulator += dt;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      step(STEP);
      accumulator -= STEP;
      steps += 1;
    }
    if (steps === 5) accumulator = 0;
  } else {
    // Frozen staged scenes still consume input bookkeeping so nothing leaks.
    consumePressed(input);
    consumeClick(input);
  }
  draw(ctx, state, canvas.width, canvas.height);
}
requestAnimationFrame(frame);
