// Tuning for Mirelight: one clear job — every number that shapes play lives here.

export const WORLD = { width: 2600, height: 1700 };
export const DAY_LENGTH = 150;
export const GOAL_DAYS = 3;

export const PLAYER = {
  speed: 175,
  waterSpeed: 112,
  radius: 16,
  gatherRange: 62,
  attackRange: 58,
  attackArc: 1.25,
  attackCooldown: 0.45,
  attackDamage: 2,
};

export const METERS = {
  hungerDrain: 0.26,
  warmthDayDrain: 0.22,
  warmthNightDrain: 0.55,
  warmthRainExtra: 0.35,
  fireWarmth: 7,
  shelterWarmth: 3.5,
  fireHeal: 1.6,
  shelterHeal: 1.2,
  starveDamage: 2.2,
  freezeDamage: 2.2,
};

export const FOOD = { cattail: 20, meal: 46, glowcap: 6 };

// What each node gives, and how long gathering takes (seconds; axe is faster).
export const NODES = {
  reed: { label: 'Reed', yield: 2, time: 0.55, color: '#7fae4c' },
  timber: { label: 'Driftwood', yield: 2, time: 0.7, color: '#8a6b45' },
  stone: { label: 'Stone', yield: 2, time: 0.7, color: '#9aa3a8' },
  cattail: { label: 'Cattail', yield: 2, time: 0.5, color: '#c98f3d' },
  glowcap: { label: 'Glowcap', yield: 1, time: 0.5, color: '#7fe0c3' },
};

export const RECIPES = [
  {
    id: 'axe', key: '1', name: 'Stone Axe', kind: 'tool',
    cost: { stone: 2, timber: 1 },
    help: 'Gather twice as fast, hit harder',
  },
  {
    id: 'campfire', key: '2', name: 'Campfire', kind: 'build',
    cost: { timber: 3, stone: 2 },
    help: 'Light + warmth. Feed it timber (B). Cook here (C).',
  },
  {
    id: 'shelter', key: '3', name: 'Reed Shelter', kind: 'build',
    cost: { reed: 5, timber: 3 },
    help: 'Warmth + slow healing inside its ring',
  },
  {
    id: 'lantern', key: '4', name: 'Signal Lantern', kind: 'build',
    cost: { reed: 4, timber: 4, stone: 3, glowcap: 2 },
    help: 'WIN: build it, then survive to dawn',
  },
];

export const THREATS = {
  wisp: { hp: 3, speed: 78, touch: 7, radius: 14, score: 0 },
  snapper: { hp: 5, speed: 96, touch: 13, radius: 20, score: 0 },
};

export const RESOURCE_LABELS = {
  reed: 'Reed', timber: 'Timber', stone: 'Stone',
  cattail: 'Cattail', glowcap: 'Glowcap', meal: 'Meal',
};

export const START_INVENTORY = { reed: 0, timber: 0, stone: 0, cattail: 1, glowcap: 0, meal: 0 };
