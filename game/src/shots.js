// Deterministic staged scenes for screenshots: real game state, frozen in place.

import { DAY_LENGTH } from './config.js';

function baseShot(state, day, frac) {
  state.screen = 'play';
  state.frozen = true;
  state.day = day;
  state.dayTime = DAY_LENGTH * frac;
  state.over = false;
  state.won = false;
  state.threats = [];
  state.floats = [];
  state.messageTimer = 0;
  state.weatherPattern = [{ from: 0, to: 1, kind: 'clear' }];
}

function nearNode(state, kind, x, y) {
  state.world.nodes.push({ kind, x, y, amount: 1, respawn: 0, sway: 1.2 });
}

export function stageShot(state, name) {
  const p = state.player;
  const camp = state.world.camp;
  if (name === 'gather') {
    baseShot(state, 1, 0.3);
    state.animT = 1.0;
    p.x = camp.x + 40;
    p.y = camp.y + 30;
    p.health = 92; p.hunger = 78; p.warmth = 88;
    p.hasAxe = true;
    p.inv = { reed: 3, timber: 2, stone: 2, cattail: 2, glowcap: 0, meal: 0 };
    nearNode(state, 'reed', p.x + 52, p.y - 18);
    nearNode(state, 'timber', p.x - 110, p.y + 60);
    nearNode(state, 'cattail', p.x + 130, p.y + 70);
    const node = state.world.nodes[state.world.nodes.length - 3];
    p.gatherTarget = node;
    p.gatherProgress = 0.62;
    p.swingTimer = 0.18;
    state.gatherNode = node;
    state.floats.push({ x: p.x + 60, y: p.y - 50, text: '+2 Reed', color: '#ffe9a8', life: 1 });
    state.message = 'Gathering reed — hold E beside a node';
    state.messageTimer = 99;
    return;
  }
  if (name === 'build') {
    baseShot(state, 3, 0.62);
    state.animT = 2.0;
    p.x = camp.x + 60;
    p.y = camp.y + 60;
    p.health = 84; p.hunger = 64; p.warmth = 76;
    p.hasAxe = true;
    p.inv = { reed: 2, timber: 1, stone: 1, cattail: 3, glowcap: 1, meal: 1 };
    state.fires = [{ id: 'campfire', x: camp.x - 80, y: camp.y + 10, fuel: 82 }];
    state.builds = [
      { id: 'shelter', x: camp.x + 110, y: camp.y + 50, fuel: 0 },
      { id: 'lantern', x: camp.x, y: camp.y - 70, fuel: 0 },
    ];
    state.lanternBuilt = true;
    state.builtCount = 3;
    state.gatheredTotal = 41;
    nearNode(state, 'stone', p.x - 120, p.y - 60);
    nearNode(state, 'reed', p.x + 150, p.y - 40);
    state.threats.push({ kind: 'snapper', hp: 5, x: p.x + 300, y: p.y + 160, wobble: 1, touchTimer: 0, charge: 0, lx: 0, ly: 0 });
    state.message = 'Signal Lantern built — survive to dawn';
    state.messageTimer = 99;
    return;
  }
  if (name === 'night') {
    baseShot(state, 2, 0.86);
    state.animT = 3.0;
    p.x = camp.x + 30;
    p.y = camp.y + 40;
    p.health = 71; p.hunger = 52; p.warmth = 47;
    p.hasAxe = true;
    p.inv = { reed: 4, timber: 3, stone: 2, cattail: 1, glowcap: 2, meal: 1 };
    state.fires = [{ id: 'campfire', x: camp.x - 70, y: camp.y, fuel: 74 }];
    state.builds = [{ id: 'shelter', x: camp.x + 120, y: camp.y + 60, fuel: 0 }];
    state.builtCount = 2;
    state.gatheredTotal = 28;
    p.nearFire = true;
    const wispAt = [[250, -130], [-260, -90], [120, -220]];
    for (const [dx, dy] of wispAt) {
      state.threats.push({ kind: 'wisp', hp: 3, x: p.x + dx, y: p.y + dy, wobble: 1.5, touchTimer: 0 });
    }
    state.threats.push({ kind: 'snapper', hp: 5, x: p.x - 330, y: p.y + 190, wobble: 0.5, touchTimer: 0, charge: 0, lx: 0, ly: 0 });
    state.message = 'Night: wisps fear the firelight — stay close';
    state.messageTimer = 99;
    return;
  }
  // Default: the cover. Day, camp built, resources gathered, both threats in frame.
  baseShot(state, 2, 0.32);
  state.animT = 1.4;
  p.x = camp.x + 40;
  p.y = camp.y + 50;
  p.health = 96; p.hunger = 82; p.warmth = 94;
  p.hasAxe = true;
  p.inv = { reed: 6, timber: 5, stone: 4, cattail: 3, glowcap: 2, meal: 1 };
  state.fires = [{ id: 'campfire', x: camp.x - 80, y: camp.y + 20, fuel: 88 }];
  state.builds = [
    { id: 'shelter', x: camp.x + 120, y: camp.y + 70, fuel: 0 },
    { id: 'lantern', x: camp.x, y: camp.y - 70, fuel: 0 },
  ];
  state.lanternBuilt = true;
  state.builtCount = 3;
  state.gatheredTotal = 34;
  nearNode(state, 'reed', p.x - 150, p.y - 70);
  nearNode(state, 'timber', p.x + 190, p.y - 50);
  nearNode(state, 'stone', p.x - 190, p.y + 90);
  nearNode(state, 'cattail', p.x + 170, p.y + 110);
  nearNode(state, 'glowcap', p.x - 60, p.y - 130);
  state.threats.push({ kind: 'wisp', hp: 3, x: p.x + 290, y: p.y - 140, wobble: 1, touchTimer: 0 });
  state.threats.push({ kind: 'snapper', hp: 5, x: p.x - 300, y: p.y + 170, wobble: 0.5, touchTimer: 0, charge: 0, lx: 0, ly: 0 });
  state.floats.push({ x: p.x - 150, y: p.y - 100, text: '+2 Reed', color: '#ffe9a8', life: 1 });
  state.message = 'The marsh at midday — gather before night';
  state.messageTimer = 99;
}
