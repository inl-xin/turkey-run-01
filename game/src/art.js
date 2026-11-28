// Every picture in the game is drawn here with canvas paths: the farm and kitchen
// backdrops, the ground, and the cast — turkey, farmer, oven, cleaver, haystack,
// pumpkin, fence, corn and pie. Autumn colours throughout, big readable shapes, and
// a little comedy in the faces: the turkey sweats when the farmer is close, and the
// farmer shouts his feelings in speech bubbles.

import { FARMER, FIELD, PALETTE as P, TURKEY } from './config.js';
import { ITEM_SIZE, KIND_CORN, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PIE, KIND_PUMPKIN } from './world.js';

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** The sky, sun, clouds and hills of the farm; the tiled wall and shelves of the kitchen. */
export function drawBackdrop(ctx, state) {
  const w = FIELD.width;
  const scroll = state.distance * 30;
  if (state.stage === 'kitchen') {
    ctx.fillStyle = '#f3dfba';
    ctx.fillRect(0, 0, w, FIELD.groundY);
    // Wall tiles.
    ctx.strokeStyle = 'rgba(160, 110, 60, 0.25)';
    ctx.lineWidth = 2;
    const tileOff = -(scroll * 0.25) % 84;
    for (let x = tileOff; x < w; x += 84) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.groundY); ctx.stroke(); }
    for (let y = 0; y < FIELD.groundY; y += 84) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // A window with the evening outside.
    roundRect(ctx, 880, 60, 240, 190, 10, '#7e4a21');
    roundRect(ctx, 892, 72, 216, 166, 6, '#2e3d5c');
    ellipse(ctx, 1052, 118, 26, 26, '#f7e8b0');
    ctx.fillStyle = '#2e3d5c';
    ctx.fillRect(892, 148, 216, 6);
    ctx.fillRect(994, 72, 6, 166);
    // Hanging pans and ladles along the top.
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(w, 44); ctx.stroke();
    const panOff = -(scroll * 0.25) % 300;
    for (let x = panOff; x < w + 120; x += 300) {
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + 40, 44); ctx.lineTo(x + 40, 78); ctx.stroke();
      ellipse(ctx, x + 40, 108, 34, 30, P.oven);
      ellipse(ctx, x + 40, 104, 26, 22, P.ovenDark);
      ctx.beginPath(); ctx.moveTo(x + 190, 44); ctx.lineTo(x + 190, 96); ctx.stroke();
      roundRect(ctx, x + 178, 96, 24, 40, 8, P.steel);
    }
    // A shelf of jars.
    roundRect(ctx, 60, 300, 330, 14, 4, '#8a5a2b');
    const jarCols = ['#c96f2e', '#7fb069', '#a83226', '#e9c46a'];
    for (let i = 0; i < 4; i += 1) {
      roundRect(ctx, 84 + i * 80, 252, 46, 48, 8, jarCols[i]);
      roundRect(ctx, 92 + i * 80, 240, 30, 12, 4, '#6f451e');
    }
    return;
  }
  // Farm sky.
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(1, P.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, FIELD.groundY);
  ellipse(ctx, 1090, 110, 58, 58, P.sun);
  ellipse(ctx, 1090, 110, 74, 74, 'rgba(255, 243, 176, 0.35)');
  // Clouds drift slowest.
  ctx.fillStyle = 'rgba(255, 250, 238, 0.9)';
  const cloudOff = -(scroll * 0.06) % 520;
  for (let x = cloudOff - 200; x < w + 200; x += 520) {
    ellipse(ctx, x + 120, 96, 62, 24, 'rgba(255,250,238,0.9)');
    ellipse(ctx, x + 168, 82, 44, 30, 'rgba(255,250,238,0.9)');
    ellipse(ctx, x + 76, 84, 38, 20, 'rgba(255,250,238,0.9)');
  }
  // Hills, near and far.
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  const farOff = -(scroll * 0.18) % 640;
  for (let x = farOff - 640; x < w + 640; x += 640) {
    ctx.quadraticCurveTo(x + 320, FIELD.groundY - 250, x + 640, FIELD.groundY - 60);
  }
  ctx.lineTo(w, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  // A red barn rides the far hill line, coming round again every few hundred metres.
  const barnX = w - ((scroll * 0.18) % (w + 420)) + 120;
  drawBarn(ctx, barnX, FIELD.groundY - 148, 0.62);
  ctx.fillStyle = P.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.groundY);
  const nearOff = -(scroll * 0.45) % 480;
  for (let x = nearOff - 480; x < w + 480; x += 480) {
    ctx.quadraticCurveTo(x + 240, FIELD.groundY - 120, x + 480, FIELD.groundY - 26);
  }
  ctx.lineTo(w, FIELD.groundY);
  ctx.closePath();
  ctx.fill();
  // Scarecrow on the near hill.
  const scX = w - ((scroll * 0.45) % (w + 700)) + 60;
  const scY = FIELD.groundY - 96;
  ctx.strokeStyle = '#5d3a17';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(scX, scY + 74); ctx.lineTo(scX, scY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(scX - 30, scY + 22); ctx.lineTo(scX + 30, scY + 22); ctx.stroke();
  ellipse(ctx, scX, scY - 12, 13, 13, P.hay);
  roundRect(ctx, scX - 20, scY - 30, 40, 8, 3, P.hayDark);
  roundRect(ctx, scX - 8, scY - 40, 16, 12, 3, P.hayDark);
}

/** The Freedom Barn: red boards, white cross-braced door, a little hayloft. */
export function drawBarn(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(-70, -110, 140, 110);
  ctx.fillStyle = P.barnDark;
  ctx.beginPath();
  ctx.moveTo(-82, -110); ctx.lineTo(0, -168); ctx.lineTo(82, -110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(-26, -64, 52, 64);
  ctx.strokeStyle = P.barnDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(-26, -64, 52, 64);
  ctx.beginPath(); ctx.moveTo(-26, -64); ctx.lineTo(26, 0); ctx.moveTo(26, -64); ctx.lineTo(-26, 0); ctx.stroke();
  roundRect(ctx, -16, -140, 32, 30, 3, '#7e241b');
  ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 3; ctx.strokeRect(-16, -140, 32, 30);
  ctx.restore();
}

/** The dirt (or kitchen tiles) under everyone's feet, scrolling with the run. */
export function drawGround(ctx, state) {
  const w = FIELD.width;
  const y = FIELD.groundY;
  if (state.stage === 'kitchen') {
    ctx.fillStyle = '#b8542e';
    ctx.fillRect(0, y, w, FIELD.height - y);
    ctx.fillStyle = '#a34a26';
    const off = -(state.distance * 30) % 92;
    for (let x = off; x < w; x += 92) ctx.fillRect(x, y, 44, FIELD.height - y);
    ctx.fillStyle = '#8a3c1e';
    ctx.fillRect(0, y, w, 6);
    return;
  }
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, y, w, FIELD.height - y);
  ctx.fillStyle = P.groundDark;
  const off = -(state.distance * 30) % 130;
  for (let x = off; x < w; x += 130) {
    ellipse(ctx, x + 40, y + 34, 16, 5, P.groundDark);
    ellipse(ctx, x + 96, y + 62, 11, 4, P.groundDark);
  }
  ctx.fillStyle = P.grass;
  ctx.fillRect(0, y, w, 7);
}

/** One streamed thing: an obstacle, a hiding place or a pickup, at its screen place. */
export function drawItem(ctx, item, state) {
  const size = ITEM_SIZE[item.kind];
  const x = item.x;
  const gy = FIELD.groundY;
  ctx.save();
  if (item.kind === KIND_FENCE) {
    ctx.fillStyle = '#6f451e';
    ctx.fillRect(x + 2, gy - size.h, 7, size.h);
    ctx.fillRect(x + size.w - 9, gy - size.h, 7, size.h);
    ctx.fillStyle = '#86592a';
    ctx.fillRect(x, gy - size.h + 8, size.w, 9);
    ctx.fillRect(x, gy - 24, size.w, 9);
  } else if (item.kind === KIND_PUMPKIN) {
    ellipse(ctx, x + size.w / 2, gy - size.h / 2 + 4, size.w / 2, size.h / 2, P.pumpkin);
    ctx.strokeStyle = P.pumpkinDark; ctx.lineWidth = 3;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.ellipse(x + size.w / 2 + dx, gy - size.h / 2 + 4, 8, size.h / 2 - 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    roundRect(ctx, x + size.w / 2 - 4, gy - size.h - 2, 8, 10, 3, '#5d7a2e');
    // A cheeky carved grin on the biggest pumpkins.
    ctx.fillStyle = '#5d3410';
    ctx.beginPath();
    ctx.moveTo(x + 14, gy - 18); ctx.lineTo(x + 24, gy - 10); ctx.lineTo(x + 34, gy - 18); ctx.lineTo(x + 30, gy - 8); ctx.lineTo(x + 18, gy - 8); ctx.closePath(); ctx.fill();
  } else if (item.kind === KIND_OVEN) {
    roundRect(ctx, x, gy - size.h, size.w, size.h, 7, P.oven);
    roundRect(ctx, x + 8, gy - size.h + 10, size.w - 16, 40, 5, P.ovenDark);
    roundRect(ctx, x + 13, gy - size.h + 15, size.w - 26, 30, 4, '#1d2126');
    // The fire inside, and the dreadful silhouette of a roast that made it.
    const flicker = 0.75 + Math.sin(state.time * 11 + x) * 0.25;
    ctx.fillStyle = `rgba(240, 120, 40, ${0.55 * flicker})`;
    ctx.fillRect(x + 13, gy - size.h + 34, size.w - 26, 11);
    ctx.fillStyle = P.steel;
    ctx.fillRect(x + 8, gy - size.h + 56, size.w - 16, 6);
    for (let i = 0; i < 3; i += 1) ellipse(ctx, x + 16 + i * 22, gy - size.h + 5, 5, 5, '#22262b');
    ctx.fillStyle = '#22262b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROAST-O-MATIC', x + size.w / 2, gy - 8);
  } else if (item.kind === KIND_KNIFE) {
    const cy = gy - 61 + Math.sin(state.time * 6 + x * 0.05) * 3;
    ctx.translate(x + size.w / 2, cy);
    ctx.rotate(Math.sin(state.time * 9 + x * 0.03) * 0.16);
    // Motion streaks behind the blade.
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
    for (const dy of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(-size.w / 2 - 16, dy); ctx.lineTo(-size.w / 2 - 4, dy); ctx.stroke(); }
    ctx.fillStyle = P.steel;
    ctx.beginPath();
    ctx.moveTo(-size.w / 2, -4);
    ctx.lineTo(size.w / 2 - 16, -10);
    ctx.lineTo(size.w / 2, 0);
    ctx.lineTo(size.w / 2 - 16, 10);
    ctx.lineTo(-size.w / 2, 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a26';
    roundRect(ctx, -size.w / 2 - 2, -5, 16, 10, 4, '#7a4a26');
  } else if (item.kind === KIND_HAY) {
    ellipse(ctx, x + size.w / 2, gy - size.h / 2 + 6, size.w / 2, size.h / 2, P.hay);
    ctx.strokeStyle = P.hayDark; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 12 + i * 20, gy - size.h + 12 + (i % 2) * 8);
      ctx.lineTo(x + 22 + i * 20, gy - 16);
      ctx.stroke();
    }
    roundRect(ctx, x + 6, gy - 26, size.w - 12, 8, 4, '#b3543f');
  } else if (item.kind === KIND_CORN) {
    const cy = gy - 34 - (item.bob ?? 0) + Math.sin(state.time * 3 + x * 0.04) * 3;
    ctx.translate(x + size.w / 2, cy);
    ctx.rotate(-0.5);
    roundRect(ctx, -8, -15, 16, 30, 8, '#f2c94c');
    ctx.fillStyle = '#d9a92f';
    for (let r = -10; r <= 10; r += 7) { ctx.fillRect(-8, r, 16, 2); }
    ctx.fillStyle = '#7fb069';
    ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(-16, 24); ctx.lineTo(-2, 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, 12); ctx.lineTo(16, 24); ctx.lineTo(2, 18); ctx.closePath(); ctx.fill();
  } else if (item.kind === KIND_PIE) {
    const cy = gy - 30 - (item.bob ?? 0) + Math.sin(state.time * 3 + x * 0.04) * 3;
    ellipse(ctx, x + size.w / 2, cy + 6, size.w / 2, 9, '#c9ced6');
    ellipse(ctx, x + size.w / 2, cy + 2, size.w / 2 - 4, 10, '#d98e4a');
    ctx.strokeStyle = '#a8641f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 8, cy - 2); ctx.lineTo(x + size.w - 8, cy + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, cy + 6); ctx.lineTo(x + size.w - 8, cy - 2); ctx.stroke();
    ellipse(ctx, x + size.w / 2, cy - 4, 5, 5, '#a83226');
  }
  ctx.restore();
}

/** The turkey itself: tail fan, worried eye, running legs, sweat when danger is near. */
export function drawTurkey(ctx, state) {
  const t = state.turkey;
  const cx = TURKEY.x;
  const feet = FIELD.groundY - t.yOff;
  const duck = t.ducking && t.grounded;
  const bodyY = feet - (duck ? 26 : 44);
  const phase = t.runPhase;
  ctx.save();
  if (t.invuln > 0 && Math.floor(state.time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  // Dash speed lines.
  if (t.dashing) {
    ctx.strokeStyle = 'rgba(255,246,227,0.7)'; ctx.lineWidth = 4;
    for (const dy of [-52, -30, -12]) {
      ctx.beginPath(); ctx.moveTo(cx - 62, feet + dy); ctx.lineTo(cx - 108, feet + dy); ctx.stroke();
    }
  }
  // Legs.
  ctx.strokeStyle = P.beak; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const stride = t.grounded ? Math.sin(phase) * 16 : 10;
  ctx.beginPath(); ctx.moveTo(cx - 4, feet - 14); ctx.lineTo(cx - 4 + stride, feet - (stride > 0 ? 2 : 10)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 8, feet - 14); ctx.lineTo(cx + 8 - stride, feet - (stride < 0 ? 2 : 10)); ctx.stroke();
  // Tail fan.
  const tailBaseX = cx - 34;
  const tailBaseY = bodyY - 2;
  for (let i = 0; i < 5; i += 1) {
    const angle = -2.25 + i * 0.34 + Math.sin(phase * 0.7 + i) * 0.03;
    ctx.strokeStyle = P.tail[i % P.tail.length];
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(tailBaseX, tailBaseY);
    ctx.lineTo(tailBaseX + Math.cos(angle) * 40, tailBaseY + Math.sin(angle) * 40);
    ctx.stroke();
    ellipse(ctx, tailBaseX + Math.cos(angle) * 44, tailBaseY + Math.sin(angle) * 44, 7, 7, P.tail[i % P.tail.length]);
  }
  // Body.
  ellipse(ctx, cx, bodyY, duck ? 50 : 45, duck ? 21 : 30, P.turkeyBody);
  ellipse(ctx, cx - 4, bodyY + 4, duck ? 40 : 34, duck ? 15 : 21, P.turkeyDark);
  // Wing.
  ellipse(ctx, cx - 2, bodyY - 2, 20, 12, P.turkeyDark);
  // Neck and head.
  const headX = cx + (duck ? 46 : 40);
  const headY = bodyY - (duck ? 8 : 30);
  ctx.strokeStyle = P.head; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(cx + 24, bodyY - 8); ctx.lineTo(headX - 4, headY + 6); ctx.stroke();
  ellipse(ctx, headX, headY, 17, 15, P.head);
  // Beak and wattle.
  ctx.fillStyle = P.beak;
  ctx.beginPath(); ctx.moveTo(headX + 12, headY - 3); ctx.lineTo(headX + 28, headY + 2); ctx.lineTo(headX + 12, headY + 7); ctx.closePath(); ctx.fill();
  ellipse(ctx, headX + 8, headY + 11, 5, 8, P.wattle);
  // The eye: calm normally, wide with panic when the farmer is close.
  const panic = state.farmer.gap < 210 && !state.over;
  ellipse(ctx, headX + 5, headY - 4, panic ? 5.5 : 4, panic ? 5.5 : 4, '#221605');
  if (panic) ellipse(ctx, headX + 6.5, headY - 5.5, 1.8, 1.8, '#ffffff');
  // Sweat drops when he is really close.
  if (state.farmer.gap < 170 && !state.over) {
    ctx.fillStyle = '#7ec3e8';
    const drop = (Math.sin(state.time * 9) + 1) / 2;
    ellipse(ctx, headX - 14, headY - 16 - drop * 5, 4, 6, '#7ec3e8');
    ellipse(ctx, headX - 24, headY - 6 - drop * 3, 3, 5, '#7ec3e8');
  }
  ctx.restore();
}

/** The farmer: straw hat, overalls, long legs, and a grabbing arm when he lunges. */
export function drawFarmer(ctx, state) {
  const f = state.farmer;
  const cx = TURKEY.x - f.gap;
  const gy = FIELD.groundY;
  const tripped = f.mode === 'trip';
  const lunging = !state.turkey.hidden && f.gap <= FARMER.grabReach && !state.over;
  const phase = state.turkey.runPhase * 0.92;
  ctx.save();
  ctx.translate(cx, gy);
  if (tripped) ctx.rotate(-0.5);
  // Legs.
  ctx.strokeStyle = '#33507a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const stride = tripped ? 4 : Math.sin(phase) * 20;
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(stride, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-stride, -4); ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(stride - 4, -8, 18, 8);
  ctx.fillRect(-stride - 14, -8, 18, 8);
  // Body: shirt and overalls.
  roundRect(ctx, -24, -118, 48, 62, 10, P.farmerShirt);
  roundRect(ctx, -24, -84, 48, 30, 6, '#33507a');
  ctx.fillStyle = '#e9c46a';
  ctx.fillRect(-16, -118, 7, 34);
  ctx.fillRect(9, -118, 7, 34);
  // Back arm swings; front arm grabs when lunging.
  ctx.strokeStyle = P.farmerSkin; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-18, -108); ctx.lineTo(-30, -108 + (tripped ? -6 : Math.sin(phase) * 14)); ctx.stroke();
  if (lunging) {
    ctx.beginPath(); ctx.moveTo(18, -106); ctx.lineTo(58, -88); ctx.stroke();
    ellipse(ctx, 62, -86, 8, 8, P.farmerSkin);
    // Grabby fingers.
    ctx.lineWidth = 3.5;
    for (const dy of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(66, -86 + dy * 0.6); ctx.lineTo(76, -86 + dy); ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.moveTo(18, -108); ctx.lineTo(30, -108 - Math.sin(phase) * 14); ctx.stroke();
    ellipse(ctx, 31, -106 - Math.sin(phase) * 14, 6, 6, P.farmerSkin);
  }
  // Head and straw hat.
  ellipse(ctx, 2, -134, 17, 16, P.farmerSkin);
  ctx.fillStyle = '#8a4b1d';
  ctx.beginPath(); ctx.moveTo(10, -140); ctx.lineTo(20, -128); ctx.lineTo(8, -126); ctx.closePath(); ctx.fill(); // nose
  ellipse(ctx, 8, -138, 3.4, 3.4, '#221605'); // eye, fixed on the turkey
  ctx.fillStyle = tripped ? '#221605' : '#7e3410';
  if (f.mode === 'surge' || lunging) ellipse(ctx, 12, -124, 5, 6, '#7e3410');
  else ctx.fillRect(6, -126, 10, 3);
  roundRect(ctx, -24, -152, 52, 8, 4, P.farmerHat);
  roundRect(ctx, -13, -166, 30, 16, 5, P.farmerHat);
  // Stars circle a tripped farmer's head.
  if (tripped) {
    ctx.fillStyle = '#f2c94c';
    for (let i = 0; i < 3; i += 1) {
      const a = state.time * 5 + (i * Math.PI * 2) / 3;
      ellipse(ctx, Math.cos(a) * 24, -158 + Math.sin(a) * 7, 4, 4, '#f2c94c');
    }
  }
  ctx.restore();
  // His speech bubble rides above him.
  if (f.bubbleTime > 0 && f.bubble) drawBubble(ctx, cx + 8, gy - 196, f.bubble);
}

/** A white speech bubble with a tail, centred at (x, y). */
export function drawBubble(ctx, x, y, text) {
  ctx.save();
  ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 26;
  roundRect(ctx, x - w / 2, y - 19, w, 38, 12, '#ffffff');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 17); ctx.lineTo(x + 9, y + 17); ctx.lineTo(x, y + 31); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}
