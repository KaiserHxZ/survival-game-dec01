// Crafting and building: spend one resource to answer a danger.

import { RECIPES } from './config.js';

export function canAfford(inv, cost) {
  return Object.entries(cost).every(([key, n]) => (inv[key] ?? 0) >= n);
}

export function payCost(inv, cost) {
  for (const [key, n] of Object.entries(cost)) inv[key] -= n;
}

export function craft(state, recipeId, sounds) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe || state.over) return false;
  if (!canAfford(state.player.inv, recipe.cost)) {
    state.message = `Need more: ${recipe.name}`;
    state.messageTimer = 1.6;
    return false;
  }
  payCost(state.player.inv, recipe.cost);
  const p = state.player;
  if (recipe.kind === 'tool') {
    p.hasAxe = true;
    state.message = 'Stone Axe ready — gathering is twice as fast';
  } else {
    const placed = placeBuild(state, recipe.id);
    state.message = placed ? `${recipe.name} built` : `${recipe.name} ready`;
  }
  state.messageTimer = 2.2;
  state.builtCount += 1;
  sounds.craft();
  return true;
}

function placeBuild(state, id) {
  const p = state.player;
  const angle = state.rng() * Math.PI * 2;
  const dist = id === 'lantern' ? 0 : 54;
  const x = p.x + Math.cos(angle) * dist;
  const y = p.y + Math.sin(angle) * dist;
  const build = { id, x, y, fuel: id === 'campfire' ? 100 : 0 };
  if (id === 'lantern') {
    // The signal lantern rises on the camp clearing, where the rescue boat can see it.
    build.x = state.world.camp.x;
    build.y = state.world.camp.y - 70;
    state.lanternBuilt = true;
  }
  if (id === 'campfire') state.fires.push(build);
  else state.builds.push(build);
  return true;
}

export function nearestFire(state) {
  const p = state.player;
  let best = null;
  let bestDist = 210;
  for (const fire of state.fires) {
    const d = Math.hypot(fire.x - p.x, fire.y - p.y);
    if (d < bestDist) { best = fire; bestDist = d; }
  }
  return best;
}

export function updateFires(state, dt) {
  for (const fire of state.fires) {
    if (fire.fuel > 0) fire.fuel = Math.max(0, fire.fuel - dt * 0.9);
  }
  const fire = nearestFire(state);
  state.player.nearFire = Boolean(fire && fire.fuel > 0);
  const p = state.player;
  state.player.nearShelter = state.builds.some(
    (b) => b.id === 'shelter' && Math.hypot(b.x - p.x, b.y - p.y) < 130,
  );
}

export function feedFire(state, sounds) {
  const fire = nearestFire(state);
  if (!fire) { state.message = 'No campfire near you'; state.messageTimer = 1.4; return; }
  if (state.player.inv.timber < 1) { state.message = 'Need timber to feed the fire'; state.messageTimer = 1.4; return; }
  state.player.inv.timber -= 1;
  fire.fuel = Math.min(100, fire.fuel + 45);
  state.message = 'Fire fed — light and warmth for longer';
  state.messageTimer = 1.6;
  sounds.craft();
}

export function cookMeal(state, sounds) {
  const fire = nearestFire(state);
  if (!fire || fire.fuel <= 0) { state.message = 'Cook beside a lit campfire'; state.messageTimer = 1.4; return; }
  if (state.player.inv.cattail < 1) { state.message = 'Need a cattail to cook'; state.messageTimer = 1.4; return; }
  state.player.inv.cattail -= 1;
  state.player.inv.meal += 1;
  state.message = 'Roasted cattail — a proper meal';
  state.messageTimer = 1.6;
  sounds.craft();
}

export function eatFood(state, sounds) {
  const p = state.player;
  if (p.inv.meal > 0) {
    p.inv.meal -= 1;
    p.hunger = Math.min(100, p.hunger + 46);
    state.message = 'Ate a roasted meal (+46 hunger)';
  } else if (p.inv.cattail > 0) {
    p.inv.cattail -= 1;
    p.hunger = Math.min(100, p.hunger + 20);
    state.message = 'Ate a raw cattail (+20 hunger)';
  } else {
    state.message = 'Nothing to eat — forage cattails';
    state.messageTimer = 1.4;
    return;
  }
  state.messageTimer = 1.6;
  sounds.eat();
}
