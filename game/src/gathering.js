// Gathering: hold E beside a node, watch the ring fill, take the yield.

import { NODES, PLAYER } from './config.js';

export function nearestNode(state) {
  const p = state.player;
  let best = null;
  let bestDist = PLAYER.gatherRange;
  for (const node of state.world.nodes) {
    if (node.amount <= 0) continue;
    const d = Math.hypot(node.x - p.x, node.y - p.y);
    if (d < bestDist) { best = node; bestDist = d; }
  }
  return best;
}

export function updateGather(state, input, dt, sounds) {
  const p = state.player;
  const node = nearestNode(state);
  state.gatherNode = node;
  if (!input.gather || !node) {
    if (node !== p.gatherTarget) { p.gatherTarget = null; p.gatherProgress = 0; }
    return;
  }
  if (p.gatherTarget !== node) {
    p.gatherTarget = node;
    p.gatherProgress = 0;
  }
  const speed = p.hasAxe ? 2 : 1;
  const need = NODES[node.kind].time / speed;
  p.gatherProgress += dt / need;
  p.swingTimer = 0.18;
  if (p.gatherProgress >= 1) {
    const info = NODES[node.kind];
    const amount = info.yield;
    p.inv[node.kind] += amount;
    node.amount = 0;
    node.respawn = 26;
    p.gatherTarget = null;
    p.gatherProgress = 0;
    state.floats.push({ x: node.x, y: node.y - 24, text: `+${amount} ${info.label}`, color: '#ffe9a8', life: 1.1 });
    state.gatheredTotal += amount;
    sounds.pickup();
  }
}

export function updateRespawns(state, dt) {
  for (const node of state.world.nodes) {
    if (node.amount <= 0 && node.respawn > 0) {
      node.respawn -= dt;
      if (node.respawn <= 0) node.amount = 1;
    }
  }
}
