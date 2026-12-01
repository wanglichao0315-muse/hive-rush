// Hive Rush tuning and palette: one place for every number the game balances on.
export const FIELD = { width: 1280, height: 800 };

// The playfield keeps a margin inside the canvas for the HUD strip at the top.
export const ARENA = { x: 24, y: 84, width: 1232, height: 692 };

export const PLAYER = {
  radius: 20,
  speed: 340,
  fireInterval: 0.16,
  bulletSpeed: 720,
  maxLives: 3,
  invulnerableSeconds: 1.6,
  stingDamage: 1,
};

export const ENEMY = {
  mite:   { radius: 11, speed: 235, hp: 1, score: 10, color: '#c94f32', dark: '#7e2a18' },
  wasp:   { radius: 17, speed: 150, hp: 2, score: 25, color: '#3a2b12', dark: '#241a08' },
  beetle: { radius: 26, speed: 62,  hp: 5, score: 60, color: '#4d6b8a', dark: '#2c4258' },
};

// Wave n fields 9 + 4n raiders, trickled in; mix and speed grow with the wave.
export function wavePlan(n) {
  const total = 9 + 4 * n;
  const beetles = n >= 3 ? Math.min(1 + Math.floor((n - 3) / 2), 5) : 0;
  const wasps = Math.min(2 + n, Math.floor(total * 0.45));
  const mites = total - beetles - wasps;
  return { total, mites, wasps, beetles, spawnGap: Math.max(0.4, 0.85 - n * 0.05), speedScale: 1 + (n - 1) * 0.06 };
}

export const POLLEN = {
  radius: 9,
  value: 5,
  lifeSeconds: 7,
  dropChance: 0.62,
  comboWindowSeconds: 4,
  daringRadius: 150,
  daringBonus: 25,
};

// Kill score multiplies with the pollen combo: +1 step every 4 orbs, capped at x4.
export function comboMultiplier(combo) {
  return Math.min(4, 1 + Math.floor(combo / 4));
}

export const PALETTE = {
  skyTop: '#1d3313',
  skyBottom: '#0e1c09',
  comb: '#243d16',
  combLine: '#2f4d1d',
  amber: '#f5b81e',
  amberDeep: '#d18a06',
  cream: '#fff3c4',
  ink: '#241a08',
  leaf: '#7fb069',
  danger: '#ff5a3c',
  hudPanel: 'rgba(12, 22, 7, 0.72)',
};

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSE: 'pause',
  OVER: 'over',
};
