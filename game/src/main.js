// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), events from the world
// become sounds, and the renderer paints the screen the game is on — title, play,
// paused or over. The title screen runs an attract mode behind its panel: the
// turkey runs, the farmer chases, and the world quietly resets before either wins.
//
// ?seed=N fixes the run's pattern. ?shot=cover|farm|kitchen|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld, EVENT_CORN, EVENT_GOBBLE, EVENT_HIT, EVENT_OVER, EVENT_PIE,
  EVENT_SPOTTED, EVENT_STAGE, EVENT_TRIP,
} from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, seed);
  let painted = 0;
  function paint() {
    renderer.draw(scene.state, scene.screen, scene.best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const audio = createAudio();
  const world = createWorld(createRandom(seed));
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.startMusic();
    announce('Running! Reach the Freedom Barn at 1000 metres.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    audio.stopMusic();
    if (world.state.over === 'escaped') audio.escaped();
    else audio.caught();
    if (Math.floor(world.state.score) > best) {
      best = Math.floor(world.state.score);
      saveBest(best);
    }
    announce(world.state.over === 'escaped'
      ? `Escaped! Score ${Math.floor(world.state.score)}.`
      : `Caught! Score ${Math.floor(world.state.score)}. Best ${best}.`);
  }

  function playEvents(events) {
    if (events & EVENT_CORN) audio.corn();
    if (events & EVENT_PIE) audio.pie();
    if (events & EVENT_HIT) { audio.hit(); audio.gobble(); }
    if (events & EVENT_SPOTTED) audio.spotted();
    if (events & EVENT_TRIP) audio.trip();
    if (events & EVENT_STAGE) audio.gobble();
    if (events & EVENT_GOBBLE) audio.gobble();
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      if (!muted && screen === SCREEN_PLAY) audio.startMusic();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      audio.stopMusic();
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      audio.startMusic();
      announce('Running!');
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      // Attract mode: nobody is playing, so nobody may win — reset a finished or
      // long-running demo before it can end.
      world.step(STEP, { jumpPressed: false, ducking: false, dashing: false });
      if (world.state.over || world.state.distance > 90) world.reset();
      return;
    }
    const events = world.step(STEP, {
      jumpPressed: input.takeJumpPress(),
      ducking: input.ducking(),
      dashing: input.dashing(),
    });
    playEvents(events);
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, audio.isMuted());
  }

  // Leaving the tab pauses a running game rather than letting the farmer win unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      audio.stopMusic();
      announce('Paused.');
    }
  });

  announce('Turkey Run. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
