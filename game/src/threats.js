// Threats: wisps that hunt at night and snappers that guard the water.

import { THREATS } from './config.js';
import { isNight } from './daynight.js';
import { hurtPlayer } from './player.js';
import { nearestFire } from './crafting.js';

export function spawnThreats(state, dt) {
  state.spawnTimer -= dt;
  if (state.spawnTimer > 0) return;
  const p = state.player;
  const night = isNight(state.dayTime);
  const maxWisps = night ? 2 + state.day : 0;
  const wisps = state.threats.filter((t) => t.kind === 'wisp').length;
  const snappers = state.threats.filter((t) => t.kind === 'snapper').length;
  if (night && wisps < maxWisps) {
    state.spawnTimer = 9;
    const angle = state.rng() * Math.PI * 2;
    state.threats.push({
      kind: 'wisp', hp: THREATS.wisp.hp,
      x: p.x + Math.cos(angle) * 520, y: p.y + Math.sin(angle) * 420,
      wobble: state.rng() * 6, touchTimer: 0,
    });
  } else if (!night && snappers < 3) {
    state.spawnTimer = 11;
    const angle = state.rng() * Math.PI * 2;
    state.threats.push({
      kind: 'snapper', hp: THREATS.snapper.hp,
      x: p.x + Math.cos(angle) * 480, y: p.y + Math.sin(angle) * 380,
      wobble: state.rng() * 6, touchTimer: 0, charge: 0, lx: 0, ly: 0,
    });
  } else {
    state.spawnTimer = 4;
  }
}

export function updateThreats(state, dt, sounds) {
  const p = state.player;
  const fire = nearestFire(state);
  const fireLit = Boolean(fire && fire.fuel > 0);
  const fireDist = fire ? Math.hypot(fire.x - p.x, fire.y - p.y) : Infinity;
  const playerGuarded = fireLit && fireDist < 200;
  for (const threat of state.threats) {
    threat.wobble += dt * 3;
    threat.touchTimer = Math.max(0, threat.touchTimer - dt);
    const dx = p.x - threat.x;
    const dy = p.y - threat.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (threat.kind === 'wisp') {
      // Wisps drift in, but keep their distance from a lit fire.
      let speed = THREATS.wisp.speed + state.day * 6;
      if (playerGuarded && dist < 240) speed = -40;
      threat.x += (dx / dist) * speed * dt + Math.cos(threat.wobble) * 22 * dt;
      threat.y += (dy / dist) * speed * dt + Math.sin(threat.wobble) * 22 * dt;
      if (dist < 30 && threat.touchTimer <= 0) {
        hurtPlayer(state, THREATS.wisp.touch, threat.x, threat.y);
        threat.touchTimer = 1.1;
        sounds.hurt();
      }
    } else {
      // Snappers lurk, then charge in a straight line when the player is close.
      if (threat.charge > 0) {
        threat.charge -= dt;
        threat.x += threat.lx * THREATS.snapper.speed * 2.1 * dt;
        threat.y += threat.ly * THREATS.snapper.speed * 2.1 * dt;
      } else if (dist < 260) {
        threat.charge = 0.7;
        threat.lx = dx / dist;
        threat.ly = dy / dist;
      } else {
        threat.x += (dx / dist) * THREATS.snapper.speed * 0.35 * dt;
        threat.y += (dy / dist) * THREATS.snapper.speed * 0.35 * dt;
      }
      if (dist < 34 && threat.touchTimer <= 0) {
        hurtPlayer(state, THREATS.snapper.touch, threat.x, threat.y);
        threat.touchTimer = 1.2;
        sounds.hurt();
      }
    }
    // Daylight burns wisps away; threats never stray far from the player.
    if (threat.kind === 'wisp' && !isNight(state.dayTime)) threat.hp = 0;
    if (dist > 900) threat.hp = 0;
  }
  const before = state.threats.length;
  state.threats = state.threats.filter((t) => t.hp > 0);
  if (state.threats.length < before) {
    for (let i = 0; i < before - state.threats.length; i += 1) {
      state.floats.push({ x: p.x + 30, y: p.y - 40, text: 'Threat driven off', color: '#a8e6cf', life: 1 });
    }
  }
}

export function playerAttack(state, sounds) {
  const p = state.player;
  if (p.attackTimer > 0 || state.over) return;
  p.attackTimer = 0.45;
  p.swingTimer = 0.22;
  const damage = p.hasAxe ? 3 : 2;
  const reach = 58;
  for (const threat of state.threats) {
    const dx = threat.x - p.x;
    const dy = threat.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < reach + 16) {
      threat.hp -= damage;
      const len = dist || 1;
      threat.x += (dx / len) * 34;
      threat.y += (dy / len) * 34;
      state.floats.push({ x: threat.x, y: threat.y - 22, text: `-${damage}`, color: '#ffe9a8', life: 0.7 });
      sounds.hit();
      if (threat.hp <= 0 && threat.kind === 'wisp') {
        p.inv.glowcap += 1;
        state.floats.push({ x: threat.x, y: threat.y - 40, text: '+1 Glowcap', color: '#7fe0c3', life: 1 });
      }
    }
  }
}
