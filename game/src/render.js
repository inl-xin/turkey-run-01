// The renderer: fits the 1280x720 logical field into the window, paints the world
// (backdrop, ground, streamed items, farmer, turkey), the HUD (score, progress to
// the Freedom Barn, hearts, stamina, the farmer's distance), and the four screens —
// title, play, paused and the two endings. It reads the world state and never
// changes it; the loop in main.js owns the rules.

import { ESCAPE_METRES, FIELD, FONT, KITCHEN_START, PALETTE as P, TURKEY } from './config.js';
import { drawBackdrop, drawBarn, drawBubble, drawFarmer, drawGround, drawItem, drawTurkey } from './art.js';
import { KIND_HAY } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function text(ctx, value, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, colour = P.panel) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
}

function heart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? P.heart : 'rgba(255,246,227,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -4, -8, -16, 0, -7);
  ctx.bezierCurveTo(8, -16, 16, -4, 0, 10);
  ctx.fill();
  ctx.restore();
}

function drawWorld(ctx, state) {
  drawBackdrop(ctx, state);
  drawGround(ctx, state);
  // The Freedom Barn itself scrolls into view in the last metres of the run.
  if (state.distance > ESCAPE_METRES - 60) {
    const barnX = TURKEY.x + (ESCAPE_METRES - state.distance) * 30 + 190;
    drawBarn(ctx, barnX, FIELD.groundY + 4, 1.5);
  }
  for (const item of state.items) if (item.kind !== KIND_HAY) drawItem(ctx, item, state);
  for (const item of state.items) if (item.kind === KIND_HAY) drawItem(ctx, item, state);
  drawFarmer(ctx, state);
  drawTurkey(ctx, state);
  // Hidden in the hay: the stack is drawn over the turkey, with two eyes peeking out.
  if (state.turkey.hidden) {
    for (const item of state.items) {
      if (item.kind !== KIND_HAY) continue;
      if (item.x < TURKEY.x + 40 && item.x + 104 > TURKEY.x - 40) {
        drawItem(ctx, item, state);
        ctx.fillStyle = '#221605';
        ctx.beginPath(); ctx.arc(TURKEY.x + 16, FIELD.groundY - 34, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(TURKEY.x + 28, FIELD.groundY - 34, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

function drawHud(ctx, state, muted) {
  // Score.
  panel(ctx, 16, 14, 218, 54);
  text(ctx, 'SCORE', 30, 36, 14, '#e9c46a');
  text(ctx, String(Math.floor(state.score)).padStart(6, '0'), 30, 62, 26, P.cream);
  // Progress to the Freedom Barn.
  const barX = 330;
  const barW = 620;
  panel(ctx, barX - 12, 14, barW + 24, 54);
  ctx.fillStyle = 'rgba(255,246,227,0.25)';
  ctx.beginPath(); ctx.roundRect(barX, 30, barW, 14, 7); ctx.fill();
  ctx.fillStyle = P.pumpkin;
  const fill = Math.min(1, state.distance / ESCAPE_METRES);
  ctx.beginPath(); ctx.roundRect(barX, 30, Math.max(14, barW * fill), 14, 7); ctx.fill();
  // The kitchen stretch is marked on the bar.
  ctx.fillStyle = 'rgba(58,36,16,0.65)';
  ctx.fillRect(barX + barW * (KITCHEN_START / ESCAPE_METRES), 30, 3, 14);
  drawBarn(ctx, barX + barW + 2, 52, 0.30);
  text(ctx, `${Math.floor(state.distance)} m`, barX, 62, 17, P.cream);
  text(ctx, `FREEDOM BARN ${ESCAPE_METRES} m`, barX + barW, 62, 13, '#e9c46a', 'right');
  // Hearts.
  for (let i = 0; i < TURKEY.lives; i += 1) heart(ctx, 1180 - i * 44, 44, i < state.lives);
  // Stamina for the dash.
  panel(ctx, 16, 78, 218, 30);
  text(ctx, 'DASH', 26, 99, 13, '#bfe3ae');
  ctx.fillStyle = 'rgba(255,246,227,0.22)';
  ctx.beginPath(); ctx.roundRect(76, 86, 146, 13, 6); ctx.fill();
  ctx.fillStyle = state.turkey.dashing ? '#a5e07f' : P.stamina;
  ctx.beginPath(); ctx.roundRect(76, 86, Math.max(10, 146 * state.turkey.stamina), 13, 6); ctx.fill();
  // The farmer's distance: a chip that heats up as he closes in.
  const behind = Math.max(0, Math.round((state.farmer.gap - 40) / 30));
  const danger = state.farmer.gap < 200;
  panel(ctx, 16, 118, 218, 34, danger ? 'rgba(140, 30, 20, 0.78)' : P.panel);
  text(ctx, state.turkey.hidden ? 'FARMER: LOST YOU!' : `FARMER: ${behind} m BEHIND`, 26, 141, 15, danger ? '#ffd9d0' : P.cream);
  if (muted) text(ctx, 'SOUND OFF (M)', 1264, 706, 14, 'rgba(255,246,227,0.75)', 'right');
}

function drawBanner(ctx, state) {
  if (state.banner <= 0) return;
  const alpha = Math.min(1, state.banner / 0.5, (2.4 - state.banner) / 0.4 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  panel(ctx, 290, 250, 700, 130, 'rgba(90, 20, 10, 0.85)');
  text(ctx, 'THE KITCHEN!', 640, 308, 52, '#ffd9a0', 'center');
  text(ctx, 'Ovens! Flying cleavers! A faster farmer!', 640, 350, 22, P.cream, 'center', 'normal');
  ctx.restore();
}

function drawTitle(ctx, state, best) {
  drawWorld(ctx, state);
  ctx.fillStyle = 'rgba(42, 20, 6, 0.30)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 250, 64, 780, 452, 'rgba(255, 246, 227, 0.94)');
  text(ctx, 'TURKEY RUN', 640, 168, 76, P.barnRed, 'center');
  text(ctx, 'T H E   G R E A T   E S C A P E', 640, 208, 23, '#b85c14', 'center');
  text(ctx, 'Thanksgiving is coming — and the farmer is coming faster.', 640, 246, 20, P.ink, 'center', 'normal');
  const lines = [
    '↑ / SPACE — jump fences, pumpkins and ovens',
    '↓ — duck the flying cleavers, hide inside haystacks',
    'SHIFT — dash (mind the green stamina bar)',
    'Corn is +50 · a pie wins a heart back',
    `Outrun the farmer for ${ESCAPE_METRES} m and reach the Freedom Barn!`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 288 + i * 31, 19, '#5d4020', 'center', 'normal'));
  // The start button.
  ctx.fillStyle = P.barnRed;
  ctx.beginPath(); ctx.roundRect(490, 440, 300, 52, 14); ctx.fill();
  text(ctx, 'START RUNNING', 640, 474, 24, '#fff6e3', 'center');
  if (best > 0) text(ctx, `BEST SCORE ${best}`, 640, 548, 17, '#ffe9bd', 'center');
  text(ctx, 'Click or press SPACE · P pauses · M mutes', 640, 668, 15, 'rgba(255,246,227,0.85)', 'center', 'normal');
}

function drawOver(ctx, state, best) {
  drawWorld(ctx, state);
  ctx.fillStyle = 'rgba(30, 14, 4, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const escaped = state.over === 'escaped';
  panel(ctx, 290, 130, 700, 430, 'rgba(255, 246, 227, 0.95)');
  if (escaped) {
    text(ctx, 'ESCAPED!', 640, 232, 68, '#4a7c2f', 'center');
    text(ctx, "Free at last — this bird is nobody's dinner!", 640, 292, 23, P.ink, 'center', 'normal');
    text(ctx, 'The Freedom Barn door is shut, and supper is cancelled.', 640, 330, 19, '#5d4020', 'center', 'normal');
  } else {
    text(ctx, 'CAUGHT!', 640, 232, 68, P.barnRed, 'center');
    text(ctx, state.lives <= 0 ? 'One obstacle too many — the farmer scooped up his dinner.' : 'The farmer finally got his hands on dinner.', 640, 282, 21, P.ink, 'center', 'normal');
    text(ctx, '"GOBBLE GOBBLE…"', 640, 330, 20, '#8a6a45', 'center', 'normal');
  }
  text(ctx, `SCORE  ${Math.floor(state.score)}`, 640, escaped ? 404 : 392, 30, P.ink, 'center');
  text(ctx, `DISTANCE  ${Math.floor(state.distance)} m      BEST  ${best}`, 640, (escaped ? 404 : 392) + 42, 20, '#5d4020', 'center', 'normal');
  ctx.fillStyle = P.barnRed;
  ctx.beginPath(); ctx.roundRect(490, 486, 300, 54, 14); ctx.fill();
  text(ctx, 'RUN AGAIN', 640, 521, 24, '#fff6e3', 'center');
  text(ctx, 'Click or press SPACE', 640, 590, 15, 'rgba(255,246,227,0.9)', 'center', 'normal');
}

function drawPaused(ctx, state) {
  drawWorld(ctx, state);
  ctx.fillStyle = 'rgba(30, 14, 4, 0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'PAUSED', 640, 340, 60, P.cream, 'center');
  text(ctx, 'Press P to keep running', 640, 386, 21, '#e9c46a', 'center', 'normal');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let viewW = 1280;
  let viewH = 720;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  return {
    draw(state, screen, best, muted = false) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#2a1608';
      ctx.fillRect(0, 0, viewW, viewH);
      const scale = Math.min(viewW / FIELD.width, viewH / FIELD.height);
      ctx.translate((viewW - FIELD.width * scale) / 2, (viewH - FIELD.height * scale) / 2);
      ctx.scale(scale, scale);
      ctx.save();
      if (state.shake > 0) {
        const s = state.shake * 9;
        ctx.translate(Math.sin(state.time * 71) * s, Math.cos(state.time * 83) * s * 0.6);
      }
      if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
      else if (screen === SCREEN_OVER) drawOver(ctx, state, best);
      else if (screen === SCREEN_PAUSED) drawPaused(ctx, state);
      else {
        drawWorld(ctx, state);
        drawHud(ctx, state, muted);
        drawBanner(ctx, state);
        if (state.farmer.mode === 'warn') drawBubble(ctx, TURKEY.x - state.farmer.gap + 8, FIELD.groundY - 226, '!');
      }
      ctx.restore();
    },
  };
}
