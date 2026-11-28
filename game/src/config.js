// Gobble Run: the turkey's numbers. One place for every tuned value, so the
// world, the renderer and the screenshot autopilot all agree on the same game.
export const FIELD = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-run-best';

// The run: 600 metres of farmyard to the forest gate. 8 scrolled pixels = 1 m.
export const GOAL_METRES = 600;
export const PX_PER_METRE = 8;

// The turkey.
export const TURKEY = {
  width: 52,
  height: 44,
  minX: 110,
  maxX: 380,
  startX: 200,
  walkSpeed: 170,
  jumpVelocity: 720,
  gravity: 1900,
};

// The farmer starts this far behind the turkey and closes in whenever it stumbles.
export const FARMER = {
  gapStart: 130,
  gapMax: 280,
  catchDistance: 34,
  lagPerSecond: 18,
  gainPerStumble: 50,
};

// Speed of the scrolling world, in px/s; it grows with distance.
export const SPEED = { base: 215, perMetre: 0.22, max: 300, stumble: 0.55 };

// Hazards and pickups.
export const HAZARDS = {
  fenceWidth: 26,
  fenceHeight: 46,
  ovenWidth: 60,
  ovenHeight: 50,
  knifeWidth: 14,
  knifeHeight: 52,
  knifeFall: 520,
  puddleWidth: 90,
  puddleSlow: 0.55,
};

// Spawning: how far ahead of the right edge things appear, and the gaps between them.
export const SPAWN = {
  ahead: 100,
  minGap: 260,
  maxGap: 480,
  cornChance: 0.55,
  featherChance: 0.06,
  knifeChance: 0.3,
};

export const LIVES = 3;
export const SCORE_CORN = 10;
export const SCORE_FEATHER = 50;
export const INVINCIBLE_SECONDS = 1.3;
export const STUMBLE_SECONDS = 0.9;
