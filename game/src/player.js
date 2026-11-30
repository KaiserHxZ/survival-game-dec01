// Player state and movement: meters, walking, and the swing.

import { METERS, PLAYER, WORLD } from './config.js';
import { isWaterAt } from './world.js';
import { isNight, weatherAt } from './daynight.js';

export function makePlayer(x, y) {
  return {
    x, y, vx: 0, vy: 0, facing: 1, moving: false,
    health: 100, hunger: 100, warmth: 100,
    inv: { reed: 0, timber: 0, stone: 0, cattail: 1, glowcap: 0, meal: 0 },
    hasAxe: false,
    gatherTarget: null, gatherProgress: 0,
    attackTimer: 0, swingTimer: 0, hurtTimer: 0,
    inWater: false, nearFire: false, nearShelter: false,
  };
}

export function updatePlayer(state, input, dt) {
  const p = state.player;
  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    p.facing = dx !== 0 ? Math.sign(dx) : p.facing;
  }
  p.inWater = isWaterAt(state.world, p.x, p.y);
  const speed = p.inWater ? PLAYER.waterSpeed : PLAYER.speed;
  p.x = Math.max(20, Math.min(WORLD.width - 20, p.x + dx * speed * dt));
  p.y = Math.max(20, Math.min(WORLD.height - 20, p.y + dy * speed * dt));
  p.moving = dx !== 0 || dy !== 0;

  // Meters: hunger always falls; warmth falls faster at night and in rain.
  p.hunger = Math.max(0, p.hunger - METERS.hungerDrain * dt);
  let warmthDrain = isNight(state.dayTime) ? METERS.warmthNightDrain : METERS.warmthDayDrain;
  if (weatherAt(state, state.dayTime) === 'rain') warmthDrain += METERS.warmthRainExtra;
  if (p.nearFire) p.warmth = Math.min(100, p.warmth + METERS.fireWarmth * dt);
  else if (p.nearShelter) p.warmth = Math.min(100, p.warmth + METERS.shelterWarmth * dt);
  else p.warmth = Math.max(0, p.warmth - warmthDrain * dt);

  // Health: starving or freezing hurts; fed and warm near fire or shelter heals.
  let damage = 0;
  if (p.hunger <= 0) damage += METERS.starveDamage;
  if (p.warmth <= 0) damage += METERS.freezeDamage;
  if (damage > 0) {
    p.health = Math.max(0, p.health - damage * dt);
  } else if (p.hunger > 40 && p.warmth > 30 && (p.nearFire || p.nearShelter)) {
    p.health = Math.min(100, p.health + (p.nearShelter ? METERS.shelterHeal : METERS.fireHeal) * dt);
  }

  p.attackTimer = Math.max(0, p.attackTimer - dt);
  p.swingTimer = Math.max(0, p.swingTimer - dt);
  p.hurtTimer = Math.max(0, p.hurtTimer - dt);
  if (p.gatherTarget && !input.gather) {
    p.gatherTarget = null;
    p.gatherProgress = 0;
  }
}

export function hurtPlayer(state, amount, fromX, fromY) {
  const p = state.player;
  if (p.hurtTimer > 0 || state.over) return;
  p.health = Math.max(0, p.health - amount);
  p.hurtTimer = 0.7;
  const dx = p.x - fromX;
  const dy = p.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  p.x = Math.max(20, Math.min(WORLD.width - 20, p.x + (dx / len) * 26));
  p.y = Math.max(20, Math.min(WORLD.height - 20, p.y + (dy / len) * 26));
  state.floats.push({ x: p.x, y: p.y - 26, text: `-${amount}`, color: '#ff6b5e', life: 0.9 });
  if (p.health <= 0) {
    state.over = true;
    state.won = false;
  }
}
