// The simulation: a turkey auto-runs to the right while the world scrolls past, the
// farmer gives chase behind it, and obstacles, hiding places and pickups stream in
// from the right. Pure rules, no drawing and no sound: step(dt, control) advances the
// world one fixed step and returns an EVENT_* bitmask the loop turns into feedback.
//
// control is { jumpPressed, ducking, dashing } for this step. The turkey escapes by
// reaching ESCAPE_METRES; it is caught when the farmer's hands close the gap, or when
// its last heart is lost to an obstacle.

import {
  ESCAPE_METRES, FARMER, FIELD, KITCHEN_START, PX_PER_METRE, SCORING, TURKEY,
} from './config.js';
import { range } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_PIE = 4;
export const EVENT_OVER = 8;
export const EVENT_SPOTTED = 16;
export const EVENT_TRIP = 32;
export const EVENT_STAGE = 64;
export const EVENT_GOBBLE = 128;

export const KIND_FENCE = 'fence';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_HAY = 'hay';
export const KIND_CORN = 'corn';
export const KIND_PIE = 'pie';

/** Heights and widths of the things that stream past, in pixels. */
export const ITEM_SIZE = {
  [KIND_FENCE]: { w: 26, h: 56 },
  [KIND_PUMPKIN]: { w: 52, h: 44 },
  [KIND_OVEN]: { w: 78, h: 86 },
  [KIND_KNIFE]: { w: 66, h: 22 },
  [KIND_HAY]: { w: 104, h: 60 },
  [KIND_CORN]: { w: 30, h: 30 },
  [KIND_PIE]: { w: 36, h: 24 },
};

/** Kinds that hurt when run into (the haystack is shelter, corn and pie are pickups). */
const HURTING = new Set([KIND_FENCE, KIND_PUMPKIN, KIND_OVEN, KIND_KNIFE]);

/** What the farmer trips on: anything solid standing on the ground. */
const TRIPPABLE = new Set([KIND_FENCE, KIND_PUMPKIN, KIND_OVEN, KIND_HAY]);

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: TURKEY.lives,
    stage: 'farm',
    banner: 0,
    over: null,
    turkey: {
      yOff: 0, vy: 0, grounded: true, ducking: false, dashing: false,
      stamina: TURKEY.staminaMax, invuln: 0, slow: 0, hidden: false, runPhase: 0,
    },
    farmer: {
      gap: FARMER.startGap, mode: 'chase', timer: 0,
      nextSurge: range(random, FARMER.surgeEveryMin, FARMER.surgeEveryMax),
      bubble: '', bubbleTime: 0, tripChecked: new WeakSet(),
    },
    items: [],
    spawnIn: 420,
    shake: 0,
  };

  function turkeyBox() {
    const t = state.turkey;
    const h = t.ducking && t.grounded ? TURKEY.duckHeight : TURKEY.standHeight;
    const bottom = FIELD.groundY - t.yOff;
    return { left: TURKEY.x - 36, right: TURKEY.x + 36, top: bottom - h, bottom };
  }

  function itemBox(item) {
    const size = ITEM_SIZE[item.kind];
    if (item.kind === KIND_KNIFE) {
      const cy = FIELD.groundY - 61;
      return { left: item.x, right: item.x + size.w, top: cy - size.h / 2, bottom: cy + size.h / 2 };
    }
    if (item.kind === KIND_CORN || item.kind === KIND_PIE) {
      const cy = FIELD.groundY - 34 - (item.bob ?? 0);
      return { left: item.x, right: item.x + size.w, top: cy - size.h / 2, bottom: cy + size.h / 2 };
    }
    return { left: item.x, right: item.x + size.w, top: FIELD.groundY - size.h, bottom: FIELD.groundY };
  }

  function overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function chooseKind() {
    const kitchen = state.stage === 'kitchen';
    const roll = random();
    if (kitchen) {
      if (roll < 0.28) return KIND_OVEN;
      if (roll < 0.55) return KIND_KNIFE;
      if (roll < 0.66) return KIND_FENCE;
      if (roll < 0.77) return KIND_PUMPKIN;
      if (roll < 0.85) return KIND_HAY;
      if (roll < 0.97) return KIND_CORN;
      return KIND_PIE;
    }
    if (roll < 0.28) return KIND_FENCE;
    if (roll < 0.52) return KIND_PUMPKIN;
    if (roll < 0.72) return KIND_HAY;
    if (roll < 0.87) return KIND_CORN;
    if (roll < 0.89) return KIND_PIE;
    if (state.distance > 240 && roll < 0.97) return KIND_KNIFE;
    return KIND_CORN;
  }

  function spawn() {
    const kind = chooseKind();
    const size = ITEM_SIZE[kind];
    state.items.push({ kind, x: FIELD.width + 70, counted: false, hitDone: false, bob: range(random, 0, 10) });
    const kitchen = state.stage === 'kitchen';
    state.spawnIn = kitchen ? range(random, 305, 500) : range(random, 350, 580);
    if (kind === KIND_CORN && random() < 0.55) {
      // Corn often comes in a little trail of three.
      state.items.push({ kind, x: FIELD.width + 70 + 64, counted: true, hitDone: true, bob: range(random, 0, 10) });
      state.items.push({ kind, x: FIELD.width + 70 + 128, counted: true, hitDone: true, bob: range(random, 0, 10) });
      state.spawnIn += 140;
    }
    return size;
  }

  function say(text, seconds) {
    state.farmer.bubble = text;
    state.farmer.bubbleTime = seconds;
  }

  function stepFarmer(dt, speed) {
    const f = state.farmer;
    const kitchen = state.stage === 'kitchen';
    if (f.bubbleTime > 0) f.bubbleTime -= dt;
    let farmerSpeed = TURKEY.cruise * (kitchen ? 1.0 : 0.965);

    if (f.mode === 'trip') {
      farmerSpeed = TURKEY.cruise * 0.15;
      f.timer -= dt;
      if (f.timer <= 0) f.mode = 'chase';
    } else if (state.turkey.hidden) {
      farmerSpeed = TURKEY.cruise * FARMER.hiddenSpeed;
      if (f.bubbleTime <= 0 && random() < dt * 0.5) say('?', 0.9);
    } else if (f.mode === 'warn') {
      f.timer -= dt;
      if (f.timer <= 0) { f.mode = 'surge'; f.timer = FARMER.surgeTime; say('GOTCHA!', FARMER.surgeTime); }
    } else if (f.mode === 'surge') {
      farmerSpeed = TURKEY.cruise * (kitchen ? 1.30 : 1.24);
      f.timer -= dt;
      if (f.timer <= 0) {
        f.mode = 'chase';
        f.nextSurge = range(random, kitchen ? 5 : FARMER.surgeEveryMin, kitchen ? 8.5 : FARMER.surgeEveryMax);
      }
    } else {
      f.nextSurge -= dt;
      if (f.nextSurge <= 0) {
        f.mode = 'warn';
        f.timer = 0.7;
        say('!', 0.7);
        return EVENT_SPOTTED;
      }
    }
    f.gap += (speed - farmerSpeed) * dt;
    if (f.gap > 880) f.gap = 880;
    if (f.gap < 0) f.gap = 0;
    return 0;
  }

  function step(dt, control) {
    if (state.over) return 0;
    let events = 0;
    const t = state.turkey;
    state.time += dt;
    if (state.banner > 0) state.banner -= dt;
    if (state.shake > 0) state.shake -= dt * 3;

    // --- the turkey ---
    t.ducking = control.ducking && t.grounded;
    const wantDash = control.dashing && t.stamina > 0.02 && !t.ducking;
    t.dashing = wantDash;
    if (t.dashing) t.stamina = Math.max(0, t.stamina - TURKEY.staminaDrain * dt);
    else t.stamina = Math.min(TURKEY.staminaMax, t.stamina + TURKEY.staminaRegen * dt);
    if (control.jumpPressed && t.grounded) {
      t.vy = TURKEY.jumpVelocity;
      t.grounded = false;
    }
    if (!t.grounded) {
      t.vy -= TURKEY.gravity * dt;
      t.yOff += t.vy * dt;
      if (t.yOff <= 0) { t.yOff = 0; t.vy = 0; t.grounded = true; }
    }
    if (t.invuln > 0) t.invuln -= dt;
    if (t.slow > 0) t.slow -= dt;

    let speed = TURKEY.cruise * (t.dashing ? TURKEY.dashMultiplier : 1);
    if (t.slow > 0) speed *= 0.55;
    if (t.ducking) speed *= 0.82;
    state.distance += (speed * dt) / PX_PER_METRE;
    state.score += (speed * dt) / PX_PER_METRE * SCORING.metre;
    t.runPhase += dt * (t.grounded ? speed / 34 : 2);

    // --- the stage line ---
    if (state.stage === 'farm' && state.distance >= KITCHEN_START) {
      state.stage = 'kitchen';
      state.banner = 2.4;
      say('THE KITCHEN?!', 2.0);
      events |= EVENT_STAGE;
    }

    // --- the farmer ---
    events |= stepFarmer(dt, speed);
    const farmerX = TURKEY.x - state.farmer.gap;

    // --- the world streams past ---
    state.spawnIn -= speed * dt;
    if (state.spawnIn <= 0 && state.distance < ESCAPE_METRES - 30) spawn();
    const box = turkeyBox();
    let hidden = false;
    for (let i = state.items.length - 1; i >= 0; i -= 1) {
      const item = state.items[i];
      item.x -= speed * dt;
      const ib = itemBox(item);
      if (item.kind === KIND_HAY && overlaps(box, ib) && t.ducking) hidden = true;

      // The farmer trips over solid things that reach him.
      if (TRIPPABLE.has(item.kind) && !state.farmer.tripChecked.has(item)) {
        if (ib.right < farmerX + FARMER.width && ib.right > farmerX - 30) {
          state.farmer.tripChecked.add(item);
          if (state.farmer.mode === 'chase' && random() < 0.5) {
            state.farmer.mode = 'trip';
            state.farmer.timer = 1.15;
            state.farmer.gap += FARMER.tripLoss * 0.4;
            say('OOF!', 1.0);
            events |= EVENT_TRIP;
          }
        }
      }

      if (item.x + ITEM_SIZE[item.kind].w < -90) {
        state.items.splice(i, 1);
        continue;
      }
      if (item.counted || item.hitDone) continue;
      if (!overlaps(box, ib)) {
        if (HURTING.has(item.kind) && ib.right < box.left) {
          item.counted = true;
          state.score += SCORING.cleared;
        }
        continue;
      }
      if (item.kind === KIND_CORN) {
        item.counted = true;
        state.score += SCORING.corn;
        events |= EVENT_CORN;
        state.items.splice(i, 1);
      } else if (item.kind === KIND_PIE) {
        item.counted = true;
        if (state.lives < TURKEY.lives) state.lives += 1;
        state.score += 25;
        events |= EVENT_PIE;
        state.items.splice(i, 1);
      } else if (HURTING.has(item.kind)) {
        item.hitDone = true;
        if (t.invuln <= 0) {
          state.lives -= 1;
          t.invuln = TURKEY.invulnerable;
          t.slow = 0.7;
          state.farmer.gap = Math.max(30, state.farmer.gap - 85);
          state.shake = 0.5;
          say('HA!', 0.8);
          events |= EVENT_HIT;
        }
      }
    }
    t.hidden = hidden;
    if (hidden) state.farmer.gap += 30 * dt;

    // --- endings ---
    if (state.distance >= ESCAPE_METRES) {
      state.over = 'escaped';
      events |= EVENT_OVER;
    } else if (state.lives <= 0) {
      state.over = 'caught';
      events |= EVENT_OVER;
    } else if (!hidden && state.farmer.gap <= FARMER.caughtGap) {
      state.over = 'caught';
      events |= EVENT_OVER;
    }
    if (random() < dt * 0.05 && state.farmer.gap < 260) events |= EVENT_GOBBLE;
    return events;
  }

  return {
    state,
    step,
    /** Start over: same generator, fresh run. */
    reset() {
      const fresh = createWorld(random);
      Object.assign(state, fresh.state);
    },
    /** Test-and-screenshot staging: jump the run to a distance, clearing the road. */
    warp(metres) {
      state.distance = metres;
      state.score = Math.floor(metres);
      state.items.length = 0;
      state.spawnIn = 300;
      state.stage = metres >= KITCHEN_START ? 'kitchen' : 'farm';
      state.farmer.gap = FARMER.cruiseGap;
      state.farmer.mode = 'chase';
    },
    /** Whether the farmer is close enough to reach for the turkey. */
    farmerLunging() {
      return !state.turkey.hidden && state.farmer.gap <= FARMER.grabReach && !state.over;
    },
  };
}
