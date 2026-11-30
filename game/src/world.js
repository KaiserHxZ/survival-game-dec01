// The marsh itself: ponds, channels, gather nodes and decoration, all from one seed.

import { WORLD } from './config.js';
import { intRange, range } from './random.js';

function makePonds(rng) {
  const ponds = [
    { x: 420, y: 300, rx: 230, ry: 130 },
    { x: 2050, y: 420, rx: 260, ry: 150 },
    { x: 620, y: 1280, rx: 250, ry: 140 },
    { x: 1980, y: 1250, rx: 240, ry: 150 },
    { x: 1300, y: 850, rx: 170, ry: 90 },
  ];
  for (let i = 0; i < 4; i += 1) {
    ponds.push({
      x: range(rng, 250, WORLD.width - 250),
      y: range(rng, 250, WORLD.height - 250),
      rx: range(rng, 90, 150),
      ry: range(rng, 60, 100),
    });
  }
  return ponds;
}

// A slow winding channel across the middle of the map, plus the ponds.
export function isWaterAt(world, x, y) {
  const channelY = 880 + Math.sin(x * 0.0021) * 90;
  if (Math.abs(y - channelY) < 52 && x > 120 && x < WORLD.width - 120) return true;
  for (const pond of world.ponds) {
    const dx = (x - pond.x) / pond.rx;
    const dy = (y - pond.y) / pond.ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

function scatterNodes(rng, world, kind, count, minGap) {
  const placed = [];
  let guard = 0;
  while (placed.length < count && guard < count * 60) {
    guard += 1;
    const x = range(rng, 60, WORLD.width - 60);
    const y = range(rng, 60, WORLD.height - 60);
    if (isWaterAt(world, x, y)) continue;
    if (Math.hypot(x - world.camp.x, y - world.camp.y) < 150) continue;
    let ok = true;
    for (const other of placed) {
      if (Math.hypot(x - other.x, y - other.y) < minGap) { ok = false; break; }
    }
    if (!ok) continue;
    placed.push({ kind, x, y, amount: 1, respawn: 0, sway: rng() * Math.PI * 2 });
  }
  return placed;
}

export function generateWorld(seed, rng) {
  const world = {
    ponds: makePonds(rng),
    camp: { x: WORLD.width / 2, y: 620 },
    nodes: [],
    decor: [],
  };
  const kinds = [
    ['reed', 110, 46], ['timber', 46, 70], ['stone', 44, 70],
    ['cattail', 52, 60], ['glowcap', 34, 80],
  ];
  for (const [kind, count, gap] of kinds) {
    world.nodes.push(...scatterNodes(rng, world, kind, count, gap));
  }
  // A few guaranteed nodes close to camp so the first minute is never a hike.
  const near = [
    ['reed', -90, -40], ['reed', 110, -70], ['timber', -140, 60],
    ['stone', 150, 50], ['cattail', -60, 120], ['glowcap', 90, 130],
  ];
  for (const [kind, dx, dy] of near) {
    world.nodes.push({ kind, x: world.camp.x + dx, y: world.camp.y + dy, amount: 1, respawn: 0, sway: rng() * 6 });
  }
  for (let i = 0; i < 420; i += 1) {
    const x = range(rng, 30, WORLD.width - 30);
    const y = range(rng, 30, WORLD.height - 30);
    world.decor.push({
      x, y,
      kind: isWaterAt(world, x, y) ? 'lily' : pickKind(rng),
      size: range(rng, 3, 8),
      shade: intRange(rng, 0, 2),
    });
  }
  return world;
}

function pickKind(rng) {
  const roll = rng();
  if (roll < 0.55) return 'grass';
  if (roll < 0.8) return 'flower';
  return 'pebble';
}
