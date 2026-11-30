// All drawing: the marsh, its creatures, and a HUD in the same hand-drawn art.

import { NODES, RECIPES, RESOURCE_LABELS, WORLD } from './config.js';
import { clockText, isNight, lightLevel, phaseOf, weatherAt } from './daynight.js';
import { canAfford } from './crafting.js';
import { isWaterAt } from './world.js';

export function craftButtonRects(viewW, viewH) {
  const rects = [];
  const w = 330;
  const h = 44;
  const x = viewW - w - 14;
  for (let i = 0; i < RECIPES.length; i += 1) {
    rects.push({ id: RECIPES[i].id, x, y: viewH - 14 - (RECIPES.length - i) * (h + 6), w, h });
  }
  return rects;
}

function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(12,20,14,0.78)';
  ctx.fillRect(x - 8, y - 6, w + 16, h + 26);
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${label} ${Math.round(value)}`, x, y + h + 18);
}

function drawGround(ctx, state, cam) {
  const { width, height } = WORLD;
  ctx.fillStyle = '#4a6b35';
  ctx.fillRect(0, 0, width, height);
  // Muddy patches.
  for (let i = 0; i < 90; i += 1) {
    const gx = (i * 397) % width;
    const gy = (i * 211) % height;
    ctx.fillStyle = i % 3 === 0 ? '#5d7a3e' : '#425f2e';
    ctx.beginPath();
    ctx.ellipse(gx, gy, 90 + (i % 5) * 30, 55 + (i % 4) * 18, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Water: ponds and the winding channel, with a moving shimmer.
  ctx.fillStyle = '#2e5d66';
  for (const pond of state.world.ponds) {
    ctx.beginPath();
    ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2e5d66';
  ctx.beginPath();
  for (let x = 100; x <= width - 100; x += 20) {
    const y = 880 + Math.sin(x * 0.0021) * 90;
    ctx.rect(x, y - 52, 22, 104);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,230,230,0.35)';
  ctx.lineWidth = 2;
  for (let x = 100; x <= width - 100; x += 60) {
    const y = 880 + Math.sin(x * 0.0021) * 90 + Math.sin(state.animT * 1.4 + x * 0.02) * 5;
    ctx.beginPath();
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x + 26, y - 30);
    ctx.stroke();
  }
  // Camp clearing: packed earth where the signal lantern belongs.
  ctx.fillStyle = '#7a6a48';
  ctx.beginPath();
  ctx.ellipse(state.world.camp.x, state.world.camp.y, 130, 95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e0c8';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(state.world.camp.x, state.world.camp.y - 70, 46, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Decor.
  for (const d of state.world.decor) {
    if (d.kind === 'grass') {
      ctx.strokeStyle = d.shade === 0 ? '#6fa04a' : '#87b95c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 3, d.y - d.size - 4);
      ctx.moveTo(d.x + 3, d.y);
      ctx.lineTo(d.x + 4, d.y - d.size - 2);
      ctx.stroke();
    } else if (d.kind === 'flower') {
      ctx.fillStyle = d.shade === 0 ? '#e8d44f' : '#e08ab0';
      ctx.beginPath();
      ctx.arc(d.x, d.y - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.kind === 'lily') {
      ctx.fillStyle = '#4f8a4a';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#8a8a80';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // World edge: dark reeds fence the marsh in.
  ctx.strokeStyle = '#2f4a24';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, width - 16, height - 16);
}

function drawNode(ctx, node, animT) {
  const sway = Math.sin(animT * 1.6 + node.sway) * 3;
  if (node.kind === 'reed') {
    ctx.strokeStyle = '#7fae4c';
    ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(node.x + i * 6, node.y);
      ctx.quadraticCurveTo(node.x + i * 6 + sway, node.y - 26, node.x + i * 7 + sway * 1.4, node.y - 44 - Math.abs(i) * -4);
      ctx.stroke();
    }
  } else if (node.kind === 'timber') {
    ctx.fillStyle = '#8a6b45';
    ctx.fillRect(node.x - 22, node.y - 8, 44, 14);
    ctx.fillStyle = '#6b4f30';
    ctx.fillRect(node.x - 22, node.y - 8, 10, 14);
    ctx.strokeStyle = '#4a3822';
    ctx.lineWidth = 2;
    ctx.strokeRect(node.x - 22, node.y - 8, 44, 14);
  } else if (node.kind === 'stone') {
    ctx.fillStyle = '#9aa3a8';
    ctx.beginPath();
    ctx.moveTo(node.x - 18, node.y + 6);
    ctx.lineTo(node.x - 12, node.y - 14);
    ctx.lineTo(node.x + 8, node.y - 18);
    ctx.lineTo(node.x + 19, node.y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c8ced2';
    ctx.beginPath();
    ctx.moveTo(node.x - 12, node.y - 14);
    ctx.lineTo(node.x + 8, node.y - 18);
    ctx.lineTo(node.x + 4, node.y - 4);
    ctx.closePath();
    ctx.fill();
  } else if (node.kind === 'cattail') {
    ctx.strokeStyle = '#5d8a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(node.x, node.y);
    ctx.lineTo(node.x + sway * 0.4, node.y - 40);
    ctx.stroke();
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(node.x + sway * 0.4 - 5, node.y - 52, 10, 24);
    ctx.fillStyle = '#e8d44f';
    ctx.fillRect(node.x + sway * 0.4 - 3, node.y - 40, 6, 4);
  } else {
    const glow = 0.6 + Math.sin(animT * 2.4 + node.sway) * 0.3;
    ctx.fillStyle = `rgba(127,224,195,${glow})`;
    ctx.beginPath();
    ctx.arc(node.x, node.y - 10, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fe0c3';
    ctx.beginPath();
    ctx.arc(node.x, node.y - 12, 8, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e8f8f0';
    ctx.fillRect(node.x - 3, node.y - 10, 6, 12);
  }
  if (node.amount <= 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(node.x, node.y - 12, 20, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBuild(ctx, build, animT) {
  if (build.id === 'campfire') {
    ctx.fillStyle = '#8a8a80';
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(build.x + Math.cos(a) * 16, build.y + Math.sin(a) * 10, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (build.fuel > 0) {
      const flick = Math.sin(animT * 9) * 4;
      ctx.fillStyle = '#ff8c2e';
      ctx.beginPath();
      ctx.moveTo(build.x - 10, build.y);
      ctx.quadraticCurveTo(build.x - 4, build.y - 26 - flick, build.x, build.y - 34 - flick);
      ctx.quadraticCurveTo(build.x + 5, build.y - 24, build.x + 10, build.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd94f';
      ctx.beginPath();
      ctx.moveTo(build.x - 5, build.y);
      ctx.quadraticCurveTo(build.x, build.y - 18 - flick, build.x + 5, build.y);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(build.x - 10, build.y - 2);
      ctx.lineTo(build.x + 10, build.y - 8);
      ctx.moveTo(build.x + 10, build.y - 2);
      ctx.lineTo(build.x - 10, build.y - 8);
      ctx.stroke();
    }
  } else if (build.id === 'shelter') {
    ctx.fillStyle = '#a8845a';
    ctx.beginPath();
    ctx.moveTo(build.x - 46, build.y + 14);
    ctx.lineTo(build.x, build.y - 52);
    ctx.lineTo(build.x + 46, build.y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7fae4c';
    ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(build.x + i * 12, build.y + 14);
      ctx.lineTo(build.x + i * 7, build.y - 46);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a1e12';
    ctx.beginPath();
    ctx.moveTo(build.x - 14, build.y + 14);
    ctx.lineTo(build.x, build.y - 22);
    ctx.lineTo(build.x + 14, build.y + 14);
    ctx.closePath();
    ctx.fill();
  } else if (build.id === 'lantern') {
    ctx.strokeStyle = '#5a4028';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(build.x - 16, build.y + 20);
    ctx.lineTo(build.x, build.y - 78);
    ctx.lineTo(build.x + 16, build.y + 20);
    ctx.stroke();
    const glow = 0.75 + Math.sin(animT * 2) * 0.2;
    ctx.fillStyle = `rgba(255,217,79,${glow})`;
    ctx.beginPath();
    ctx.arc(build.x, build.y - 86, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 3;
    ctx.strokeRect(build.x - 14, build.y - 100, 28, 28);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(build.x - 8, build.y - 94, 16, 16);
  }
}

function drawThreat(ctx, threat, animT) {
  if (threat.kind === 'wisp') {
    const pulse = 0.7 + Math.sin(animT * 4 + threat.wobble) * 0.25;
    ctx.fillStyle = `rgba(190,240,255,${0.25 * pulse})`;
    ctx.beginPath();
    ctx.arc(threat.x, threat.y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8f6ff';
    ctx.beginPath();
    ctx.arc(threat.x, threat.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#123a44';
    ctx.fillRect(threat.x - 7, threat.y - 4, 5, 7);
    ctx.fillRect(threat.x + 3, threat.y - 4, 5, 7);
    ctx.strokeStyle = 'rgba(216,246,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(threat.x - 8, threat.y + 12);
    ctx.quadraticCurveTo(threat.x - 14, threat.y + 24, threat.x - 6, threat.y + 30);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#4a6b3a';
    ctx.beginPath();
    ctx.ellipse(threat.x, threat.y, 30, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(threat.x + 22, threat.y - 4);
    ctx.lineTo(threat.x + 46, threat.y + 2);
    ctx.lineTo(threat.x + 22, threat.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e0c8';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(threat.x + 30 + i * 4, threat.y + 1);
      ctx.lineTo(threat.x + 32 + i * 4, threat.y + 5);
      ctx.lineTo(threat.x + 34 + i * 4, threat.y + 1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffd94f';
    ctx.beginPath();
    ctx.arc(threat.x + 16, threat.y - 8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a5a2e';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(threat.x + i * 14 - 5, threat.y - 12);
      ctx.lineTo(threat.x + i * 14, threat.y - 22);
      ctx.lineTo(threat.x + i * 14 + 5, threat.y - 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#4a6b3a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(threat.x - 28, threat.y);
    ctx.quadraticCurveTo(threat.x - 44, threat.y + Math.sin(animT * 3) * 6, threat.x - 52, threat.y + 4);
    ctx.stroke();
  }
  // Threat health pips.
  ctx.fillStyle = '#123a44';
  ctx.fillRect(threat.x - 16, threat.y - 30, 32, 5);
  ctx.fillStyle = '#ff6b5e';
  ctx.fillRect(threat.x - 16, threat.y - 30, 32 * Math.max(0, threat.hp / (threat.kind === 'wisp' ? 3 : 5)), 5);
}

function drawPlayer(ctx, p, animT) {
  const bob = p.moving ? Math.sin(animT * 10) * 2 : 0;
  const blink = p.hurtTimer > 0 && Math.floor(animT * 12) % 2 === 0;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  if (blink) ctx.globalAlpha = 0.45;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath();
  ctx.moveTo(-13, 14);
  ctx.lineTo(0, -16);
  ctx.lineTo(13, 14);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#8a3d18';
  ctx.beginPath();
  ctx.arc(0, -14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c89a';
  ctx.beginPath();
  ctx.arc(p.facing * 2, -13, 6, 0, Math.PI * 2);
  ctx.fill();
  // Lantern in hand.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.facing * 10, -2);
  ctx.lineTo(p.facing * 18, 4);
  ctx.stroke();
  ctx.fillStyle = '#ffd94f';
  ctx.beginPath();
  ctx.arc(p.facing * 20, 8, 5, 0, Math.PI * 2);
  ctx.fill();
  // Axe over the shoulder once crafted.
  if (p.hasAxe) {
    ctx.strokeStyle = '#5a4028';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-p.facing * 8, -8);
    ctx.lineTo(-p.facing * 20, -24);
    ctx.stroke();
    ctx.fillStyle = '#9aa3a8';
    ctx.beginPath();
    ctx.moveTo(-p.facing * 20, -24);
    ctx.lineTo(-p.facing * 28, -18);
    ctx.lineTo(-p.facing * 20, -12);
    ctx.closePath();
    ctx.fill();
  }
  // Swing arc.
  if (p.swingTimer > 0) {
    ctx.strokeStyle = 'rgba(255,233,168,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 40, p.facing > 0 ? -0.9 : Math.PI - 0.9, p.facing > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }
  ctx.restore();
  // Gather ring.
  if (p.gatherTarget && p.gatherProgress > 0) {
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(p.gatherTarget.x, p.gatherTarget.y - 30, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(p.gatherTarget.x, p.gatherTarget.y - 30, 16, -Math.PI / 2, -Math.PI / 2 + p.gatherProgress * Math.PI * 2);
    ctx.stroke();
  }
}

function drawHud(ctx, state, viewW, viewH) {
  const p = state.player;
  // Meters, top left.
  bar(ctx, 22, 30, 240, 16, p.health / 100, '#e05244', 'HEALTH', p.health);
  bar(ctx, 22, 74, 240, 16, p.hunger / 100, '#e09a2e', 'HUNGER', p.hunger);
  bar(ctx, 22, 118, 240, 16, p.warmth / 100, '#4fa8e0', 'WARMTH', p.warmth);
  // Clock, top centre.
  const phase = phaseOf(state.dayTime);
  const clock = clockText(state.day, state.dayTime);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const cw = ctx.measureText(clock).width + 90;
  ctx.fillStyle = 'rgba(12,20,14,0.78)';
  ctx.fillRect(viewW / 2 - cw / 2, 12, cw, 52);
  ctx.fillStyle = '#fff8e0';
  ctx.fillText(phase === 'night' ? '☾' : '☀', viewW / 2 - cw / 2 + 30, 48);
  ctx.fillText(clock, viewW / 2 + 24, 48);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  const weather = weatherAt(state, state.dayTime);
  ctx.fillText(`${phase.toUpperCase()} · ${weather.toUpperCase()}`, viewW / 2, 84);
  // Objective, under the clock.
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#fff8e0';
  const goal = state.lanternBuilt
    ? 'Signal lit — survive to dawn (day 4)'
    : 'GOAL: build the Signal Lantern (key 4), survive 3 nights';
  ctx.fillText(goal, viewW / 2, 112);
  // Inventory, bottom left.
  const keys = ['reed', 'timber', 'stone', 'cattail', 'glowcap', 'meal'];
  const slot = 62;
  const ix = 16;
  const iy = viewH - slot - 40;
  ctx.textAlign = 'center';
  for (let i = 0; i < keys.length; i += 1) {
    const x = ix + i * (slot + 6);
    ctx.fillStyle = 'rgba(12,20,14,0.8)';
    ctx.fillRect(x, iy, slot, slot);
    ctx.strokeStyle = '#e8e0c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, iy, slot, slot);
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(String(p.inv[keys[i]]), x + slot / 2, iy + 30);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(RESOURCE_LABELS[keys[i]].toUpperCase(), x + slot / 2, iy + 50);
  }
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('INVENTORY', ix, iy - 8);
  if (p.hasAxe) {
    ctx.fillStyle = '#a8e6cf';
    ctx.fillText('AXE ✓  (gather x2, hit harder)', ix, iy + slot + 20);
  }
  // Craft panel, bottom right.
  const rects = craftButtonRects(viewW, viewH);
  ctx.textAlign = 'left';
  for (let i = 0; i < RECIPES.length; i += 1) {
    const r = RECIPES[i];
    const rect = rects[i];
    const afford = canAfford(p.inv, r.cost);
    ctx.fillStyle = afford ? 'rgba(30,52,30,0.88)' : 'rgba(52,30,30,0.88)';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = '#e8e0c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`[${r.key}] ${r.name}`, rect.x + 10, rect.y + 20);
    const cost = Object.entries(r.cost).map(([k, n]) => `${n} ${RESOURCE_LABELS[k]}`).join(' + ');
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = afford ? '#a8e6cf' : '#ffb0a0';
    ctx.fillText(cost, rect.x + 10, rect.y + 38);
  }
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('CRAFT — click or press 1–4', rects[0].x, rects[0].y - 8);
  // Context prompt, centre above the panels.
  let prompt = 'WASD move · E gather · SPACE hit · F eat';
  const node = state.gatherNode;
  if (node) prompt = `E: gather ${NODES[node.kind].label} · SPACE: hit`;
  else if (p.nearFire) prompt = 'C cook · B feed fire · E gather';
  else if (p.nearShelter) prompt = 'Shelter ring: warmth + healing';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const pw = ctx.measureText(prompt).width + 28;
  ctx.fillStyle = 'rgba(12,20,14,0.8)';
  ctx.fillRect(viewW / 2 - pw / 2, viewH - 118, pw, 34);
  ctx.fillStyle = '#fff8e0';
  ctx.fillText(prompt, viewW / 2, viewH - 94);
  // Toast message, below the warnings so lines never collide.
  if (state.messageTimer > 0) {
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(state.message, viewW / 2, 196);
  }
  // Low-meter warnings.
  if (p.hunger < 25 || p.warmth < 25 || p.health < 30) {
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ff8a7a';
    const warn = p.health < 30 ? 'LOW HEALTH — get to fire or shelter' : p.hunger < 25 ? 'HUNGRY — press F to eat' : 'FREEZING — get to a campfire';
    ctx.fillText(warn, viewW / 2, 168);
  }
}

function drawOverlay(ctx, state, viewW, viewH) {
  ctx.fillStyle = 'rgba(8,14,10,0.72)';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px Georgia, serif';
  if (state.screen === 'title') {
    ctx.fillText('MIRELIGHT', viewW / 2, viewH / 2 - 130);
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('Signal of the Reed Marsh', viewW / 2, viewH / 2 - 88);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('You are stranded on a foggy reed marsh. Gather, build, and keep the fire lit.', viewW / 2, viewH / 2 - 48);
    ctx.fillText('Raise the Signal Lantern and survive 3 nights until the rescue boat sees it.', viewW / 2, viewH / 2 - 20);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('WASD move · E gather · SPACE hit · F eat · C cook · B feed fire · 1–4 craft', viewW / 2, viewH / 2 + 28);
    ctx.fillText('Wisps hunt at night and fear firelight. Snappers guard the water.', viewW / 2, viewH / 2 + 58);
    ctx.fillStyle = '#ffd94f';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Click or press ENTER to begin', viewW / 2, viewH / 2 + 108);
  } else if (state.over) {
    ctx.fillStyle = state.won ? '#a8e6cf' : '#ff8a7a';
    ctx.fillText(state.won ? 'RESCUED' : 'THE MARSH KEEPS YOU', viewW / 2, viewH / 2 - 70);
    ctx.fillStyle = '#fff8e0';
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText(state.won
      ? 'The boat saw your lantern at dawn. You kept the fire alive for 3 nights.'
      : 'Your light went out on the marsh. The wisps drift on without you.', viewW / 2, viewH / 2 - 28);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`Survived ${state.day} day(s) · Gathered ${state.gatheredTotal} · Built ${state.builtCount}`, viewW / 2, viewH / 2 + 14);
    ctx.fillText('Press R to play again', viewW / 2, viewH / 2 + 58);
  }
  ctx.textAlign = 'left';
}

export function draw(ctx, state, viewW, viewH) {
  const p = state.player;
  const camX = Math.max(0, Math.min(WORLD.width - viewW, p.x - viewW / 2));
  const camY = Math.max(0, Math.min(WORLD.height - viewH, p.y - viewH / 2));
  ctx.save();
  ctx.translate(-camX, -camY);
  drawGround(ctx, state, camX, camY);
  // Campfire light rings on the ground, before entities.
  for (const fire of state.fires) {
    if (fire.fuel <= 0) continue;
    ctx.fillStyle = 'rgba(255,200,90,0.14)';
    ctx.beginPath();
    ctx.arc(fire.x, fire.y, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  const drawables = [];
  for (const node of state.world.nodes) if (node.amount > 0) drawables.push({ y: node.y, draw: () => drawNode(ctx, node, state.animT) });
  for (const build of [...state.fires, ...state.builds]) drawables.push({ y: build.y, draw: () => drawBuild(ctx, build, state.animT) });
  for (const threat of state.threats) drawables.push({ y: threat.y, draw: () => drawThreat(ctx, threat, state.animT) });
  drawables.push({ y: p.y, draw: () => drawPlayer(ctx, p, state.animT) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  // Floating pickup text.
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (1.1 - f.life) * 30);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  // Rain and fog.
  const weather = weatherAt(state, state.dayTime);
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,220,240,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 90; i += 1) {
      const rx = camX + ((i * 173 + state.animT * 340) % (viewW + 60)) - 30;
      const ry = camY + ((i * 97 + state.animT * 620) % (viewH + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
  }
  if (weather === 'fog' || isNight(state.dayTime)) {
    ctx.fillStyle = weather === 'fog' ? 'rgba(210,220,210,0.10)' : 'rgba(10,16,40,0.06)';
    ctx.fillRect(camX, camY, viewW, viewH);
  }
  // Night darkness over the world, with warm pools of light.
  const light = lightLevel(state.dayTime);
  if (light < 0.9) {
    ctx.fillStyle = `rgba(8,12,34,${(0.9 - light) * 0.62})`;
    ctx.fillRect(camX, camY, viewW, viewH);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pools = [{ x: p.x, y: p.y, r: 130, a: 0.28 }];
    for (const fire of state.fires) if (fire.fuel > 0) pools.push({ x: fire.x, y: fire.y, r: 190, a: 0.4 });
    for (const build of state.builds) if (build.id === 'lantern') pools.push({ x: build.x, y: build.y - 80, r: 160, a: 0.38 });
    for (const threat of state.threats) if (threat.kind === 'wisp') pools.push({ x: threat.x, y: threat.y, r: 70, a: 0.3 });
    for (const pool of pools) {
      const grad = ctx.createRadialGradient(pool.x, pool.y, 8, pool.x, pool.y, pool.r);
      grad.addColorStop(0, `rgba(255,210,110,${pool.a})`);
      grad.addColorStop(1, 'rgba(255,210,110,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, pool.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
  drawHud(ctx, state, viewW, viewH);
  if (state.screen !== 'play') drawOverlay(ctx, state, viewW, viewH);
}
