// The day/night clock, light level and weather. Time is seconds since dawn of day 1.

import { DAY_LENGTH } from './config.js';

export function phaseOf(dayTime) {
  const t = dayTime / DAY_LENGTH;
  if (t < 0.08) return 'dawn';
  if (t < 0.55) return 'day';
  if (t < 0.68) return 'dusk';
  return 'night';
}

export function clockText(day, dayTime) {
  const hours = 6 + Math.floor((dayTime / DAY_LENGTH) * 24);
  const shown = hours % 24;
  const minutes = Math.floor(((dayTime / DAY_LENGTH) * 24 * 60) % 60);
  return `Day ${day} · ${String(shown).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function lightLevel(dayTime) {
  const phase = phaseOf(dayTime);
  if (phase === 'day') return 1;
  if (phase === 'dawn') return 0.72;
  if (phase === 'dusk') return 0.55;
  return 0.22;
}

export function isNight(dayTime) {
  return phaseOf(dayTime) === 'night';
}

// Weather is a fixed seeded pattern per day: rain windows the player can plan around.
export function weatherAt(state, dayTime) {
  const pattern = state.weatherPattern;
  const t = dayTime / DAY_LENGTH;
  for (const window of pattern) {
    if (t >= window.from && t < window.to) return window.kind;
  }
  return 'clear';
}

export function makeWeatherPattern(rng) {
  const pattern = [];
  const kinds = ['rain', 'fog', 'rain'];
  for (let i = 0; i < 3; i += 1) {
    const from = 0.12 + i * 0.28 + rng() * 0.08;
    pattern.push({ from, to: from + 0.09 + rng() * 0.06, kind: kinds[i] });
  }
  return pattern;
}

export function advanceClock(state, dt) {
  state.dayTime += dt;
  if (state.dayTime >= DAY_LENGTH) {
    state.dayTime -= DAY_LENGTH;
    state.day += 1;
    state.weatherPattern = makeWeatherPattern(state.rng);
    state.dawnCheck = true;
  }
}
