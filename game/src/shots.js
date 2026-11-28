// The screenshot scenes behind ?shot=cover|farm|kitchen|end. Each one builds a fresh
// world from the caller's seed and plays the real rules forward with a simple
// autopilot — jump the solid things, duck the cleavers, dash when the farmer gets
// close — until the frame the screenshot wants turns up, then stops there. Same
// seed, same frame, every time.

import { FIELD, STEP, TURKEY } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld, ITEM_SIZE, KIND_HAY, KIND_KNIFE, KIND_OVEN,
} from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const NO_CONTROL = { jumpPressed: false, ducking: false, dashing: false };

/** One autopilot decision for this step, from what is bearing down on the turkey. */
function autopilot(state, dashBelow = 185) {
  const t = state.turkey;
  const turkeyLeft = TURKEY.x - 36;
  const turkeyRight = TURKEY.x + 36;
  let duck = false;
  let jump = false;
  for (const item of state.items) {
    const size = ITEM_SIZE[item.kind];
    const ahead = item.x - turkeyRight;
    if (item.x + size.w < turkeyLeft) continue;
    if (item.kind === KIND_KNIFE) {
      if (ahead < 200 && ahead > -40) duck = true;
    } else if (item.kind === KIND_HAY) {
      if (ahead < 30 && state.farmer.gap < 230) duck = true;
    } else if (ahead < 128 && ahead > -10 && t.grounded) {
      jump = true;
    }
  }
  return {
    jumpPressed: jump && t.grounded,
    ducking: duck && !jump,
    dashing: state.farmer.gap < dashBelow && !duck,
  };
}

function runUntil(world, seconds, control, stopWhen) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, control(world.state));
    if (world.state.over) return true;
    if (stopWhen && stopWhen(world.state)) return true;
  }
  return false;
}

/** The cover: the title screen over a farm already alive behind it. */
function stageCover(seed) {
  const world = createWorld(createRandom(seed));
  runUntil(world, 1.6, () => NO_CONTROL, null);
  return { state: world.state, screen: SCREEN_TITLE, best: 0 };
}

/** Mid-run on the farm: airborne over an obstacle, the farmer in frame behind. */
function stageFarm(seed) {
  const world = createWorld(createRandom(seed));
  runUntil(world, 30, (state) => autopilot(state, 120), (state) => {
    if (state.turkey.yOff < 50 || state.turkey.yOff > 140 || state.distance < 60) return false;
    if (state.farmer.gap < 150 || state.farmer.gap > 430) return false;
    return state.items.some((item) => ['fence', 'pumpkin', 'oven'].includes(item.kind)
      && item.x > TURKEY.x - 20 && item.x < TURKEY.x + 170);
  });
  return { state: world.state, screen: SCREEN_PLAY, best: 0 };
}

/** The kitchen at its worst: an oven and a flying cleaver in the same frame. */
function stageKitchen(seed) {
  const world = createWorld(createRandom(seed));
  world.warp(560);
  runUntil(world, 12, autopilot, (state) => {
    const placed = (kind, lo, hi) => state.items.some((item) => item.kind === kind && item.x > lo && item.x < hi);
    return placed(KIND_OVEN, 520, 1230) && placed(KIND_KNIFE, 640, 1160) && state.farmer.gap < 720;
  });
  return { state: world.state, screen: SCREEN_PLAY, best: 0 };
}

/** The ending: staged near the barn, then honestly run home by the autopilot. */
function stageEnd(seed) {
  let world = createWorld(createRandom(seed));
  const starts = [948, 972, 990];
  for (let attempt = 0; attempt < starts.length; attempt += 1) {
    world = createWorld(createRandom(seed + attempt * 131));
    world.warp(starts[attempt]);
    runUntil(world, 45, autopilot, null);
    if (world.state.over === 'escaped') break;
  }
  const best = Math.floor(world.state.score);
  return { state: world.state, screen: SCREEN_OVER, best };
}

/** Set up the named scene (cover, farm, kitchen or end; any other name is the cover). */
export function stageShot(name, seed) {
  if (name === 'farm') return stageFarm(seed);
  if (name === 'kitchen') return stageKitchen(seed);
  if (name === 'end') return stageEnd(seed);
  return stageCover(seed);
}
