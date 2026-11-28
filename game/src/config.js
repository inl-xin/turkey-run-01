// Every tuning number and colour for Turkey Run in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. Distances are in metres: the turkey escapes at ESCAPE_METRES.

export const FIELD = { width: 1280, height: 720, groundY: 628 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Pixels scrolled per metre of ground: the distance counter and the world agree on this. */
export const PX_PER_METRE = 30;

/** The finish line: reach the Freedom Barn at this distance and the turkey is free. */
export const ESCAPE_METRES = 1000;

/** Where the farm ends and the kitchen begins: ovens, knives and a faster farmer. */
export const KITCHEN_START = 400;

export const TURKEY = {
  /** Screen x the turkey holds while the world scrolls past it. */
  x: 430,
  width: 92,
  standHeight: 78,
  duckHeight: 46,
  /** Jump physics, in pixels and seconds. */
  jumpVelocity: 880,
  gravity: 2400,
  /** Cruise scroll speed in px/s; the dash multiplies it. */
  cruise: 385,
  dashMultiplier: 1.55,
  /** Stamina: a full bar of dash, and how fast it comes back. */
  staminaMax: 1,
  staminaDrain: 0.55,
  staminaRegen: 0.30,
  /** Seconds of mercy blinking after a hit. */
  invulnerable: 1.6,
  lives: 3,
};

export const FARMER = {
  width: 84,
  height: 132,
  /** The gap (px behind the turkey) the run starts with, and the farmer's cruising gap. */
  startGap: 300,
  cruiseGap: 330,
  /** When the gap closes to this, he reaches out; to this, he has the turkey. */
  grabReach: 96,
  caughtGap: 40,
  /** A surge: telegraphed with a "!", then he gains ground for this long. */
  surgeEveryMin: 6.5,
  surgeEveryMax: 11,
  surgeTime: 1.9,
  surgeGain: 95,
  /** Tripping on an obstacle costs him this much ground; hiding makes him lose the scent. */
  tripLoss: 150,
  hiddenSpeed: 0.45,
};

export const SCORING = { corn: 50, cleared: 10, metre: 1 };

/** Autumn palette: pumpkin orange, barn red, cream, harvest browns. */
export const PALETTE = {
  skyTop: '#f7b733',
  skyBottom: '#fde8c8',
  sun: '#fff3b0',
  hillFar: '#d98e4a',
  hillNear: '#b96a2e',
  ground: '#8a5a2b',
  groundDark: '#6f451e',
  grass: '#c98f3d',
  cream: '#fff6e3',
  ink: '#3a2410',
  barnRed: '#a83226',
  barnDark: '#7e241b',
  pumpkin: '#e07b24',
  pumpkinDark: '#b85c14',
  pumpkinDark: '#b85c14',
  hay: '#e9c46a',
  hayDark: '#c9a13f',
  turkeyBody: '#8a5230',
  turkeyDark: '#6f3f21',
  tail: ['#a83226', '#e07b24', '#e9c46a', '#7fb069'],
  head: '#fdfdf8',
  wattle: '#d64541',
  beak: '#f2a007',
  farmerShirt: '#4a6fa5',
  farmerSkin: '#f0b98a',
  farmerHat: '#e9c46a',
  steel: '#cfd6dd',
  steelDark: '#9aa5ae',
  oven: '#565d66',
  ovenDark: '#343a41',
  heart: '#d64541',
  stamina: '#7fb069',
  panel: 'rgba(46, 26, 10, 0.72)',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
