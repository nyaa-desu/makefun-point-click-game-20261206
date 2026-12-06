// render.js — everything the player sees, painted on one canvas in plain
// Canvas 2D: three hand-painted scenes, two characters who read by
// silhouette, and the UI (dialogue, inventory, dawn meter). One art
// direction throughout: flat painterly shapes, indigo night, amber light.
import {
  DAWN_SECONDS, DIALOGUE_TOP, FLOOR_Y, INVENTORY_HEIGHT, INVENTORY_TOP, PALETTE,
  SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP, STAGE_HEIGHT, STAGE_WIDTH,
} from './config.js';
import { ITEMS, SCENES } from './data.js';
import { currentLine } from './state.js';

/** Blend two hex colours by t (0 = a, 1 = b). */
function mix(hexA, hexB, t) {
  const pa = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

/** A soft vertical gradient rect. */
function vgrad(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A radial glow, for lamps, windows and the moon. */
function glow(ctx, x, y, radius, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** Round a rectangle path (for panels and buttons). */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- The three scenes. Each has one clear focal point: the fireplace in
// the cottage, the tower on the cliff, the great lamp in the lamp room. ----

function drawCottage(ctx, state, dawn) {
  vgrad(ctx, 0, 0, STAGE_WIDTH, 620, mix('#3a2c22', '#241a12', dawn), mix('#241a12', '#1a120c', dawn));
  // Wooden floor: a thin band the characters stand on, running down to the UI.
  ctx.fillStyle = PALETTE.woodFloor;
  ctx.fillRect(0, FLOOR_Y, STAGE_WIDTH, INVENTORY_TOP - FLOOR_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(0, FLOOR_Y + 12 + i * 28, STAGE_WIDTH, 2);
  // A braided rug in front of the fire.
  ctx.fillStyle = '#7a3a3a';
  ctx.beginPath(); ctx.ellipse(380, FLOOR_Y + 2, 120, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a35454';
  ctx.beginPath(); ctx.ellipse(380, FLOOR_Y + 2, 80, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Stone fireplace, the warm heart of the room.
  ctx.fillStyle = '#5d5648';
  ctx.fillRect(280, 250, 200, 220);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(320, 330, 120, 140);
  glow(ctx, 380, 430, 130, 'rgba(255, 150, 50, 0.30)');
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(350, 470); ctx.quadraticCurveTo(360, 400, 380, 382);
  ctx.quadraticCurveTo(400, 400, 410, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.moveTo(365, 470); ctx.quadraticCurveTo(372, 425, 380, 412);
  ctx.quadraticCurveTo(388, 425, 395, 470); ctx.closePath(); ctx.fill();
  // Mantel shelf with the matches box.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(270, 240, 220, 16);
  drawMatchesBox(ctx, 350, 222);
  // Cupboard on the left wall.
  ctx.fillStyle = '#4c3120';
  ctx.fillRect(70, 170, 150, 260);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(80, 180, 130, 240);
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 3;
  ctx.strokeRect(80, 180, 130, 240);
  ctx.beginPath(); ctx.moveTo(145, 180); ctx.lineTo(145, 420); ctx.stroke();
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath(); ctx.arc(135, 300, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(155, 300, 6, 0, Math.PI * 2); ctx.fill();
  // Kettle on the little stove.
  ctx.fillStyle = '#33302c';
  ctx.fillRect(540, 380, 140, 90);
  ctx.fillStyle = '#22201e';
  ctx.fillRect(560, 350, 100, 30);
  drawKettle(ctx, 610, 316);
  // Desk with the logbook, right of Bram.
  ctx.fillStyle = '#4c3120';
  ctx.fillRect(930, 430, 160, 14);
  ctx.fillRect(945, 444, 12, 26);
  ctx.fillRect(1063, 444, 12, 26);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(975, 408, 70, 24);
  ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 1;
  ctx.strokeRect(975, 408, 70, 24);
  // Door to the cliff, far right.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(1130, 220, 120, 250);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(1142, 232, 96, 238);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath(); ctx.arc(1222, 360, 7, 0, Math.PI * 2); ctx.fill();
  // A framed picture of the old sailing ship Gullwing, and a hanging lantern.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(880, 110, 140, 95);
  ctx.fillStyle = '#1d4258';
  ctx.fillRect(890, 120, 120, 75);
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath(); ctx.moveTo(915, 185); ctx.lineTo(950, 140); ctx.lineTo(985, 185); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(947, 130, 4, 57);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1060, 60); ctx.lineTo(1060, 96); ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(1060, 112, 16, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 1060, 112, 60, 'rgba(255, 179, 71, 0.25)');
  // A round window with the moon, high on the wall.
  ctx.fillStyle = '#101830';
  ctx.beginPath(); ctx.arc(640, 120, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath(); ctx.arc(625, 108, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(640, 120, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(578, 120); ctx.lineTo(702, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 58); ctx.lineTo(640, 182); ctx.stroke();
}

function drawCliff(ctx, state, dawn) {
  // The sky lightens as dawn comes: indigo night giving way to rose.
  vgrad(ctx, 0, 0, STAGE_WIDTH, 420,
    mix(PALETTE.nightSky, '#7a4a6b', dawn), mix(PALETTE.nightSkyLow, '#c98a5e', dawn));
  // Stars, fading as dawn arrives.
  ctx.fillStyle = `rgba(232, 236, 255, ${0.9 * (1 - dawn)})`;
  const stars = [[80, 60], [200, 120], [340, 50], [520, 90], [700, 40], [900, 100], [1080, 60], [1200, 130], [460, 150], [620, 170]];
  for (const [x, y] of stars) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
  // The moon, low over the sea.
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath(); ctx.arc(1080, 110, 34, 0, Math.PI * 2); ctx.fill();
  // The sea, black glass with a moon road.
  vgrad(ctx, 0, 300, STAGE_WIDTH, 160, PALETTE.seaDeep, PALETTE.seaLight);
  ctx.fillStyle = 'rgba(232, 236, 255, 0.25)';
  ctx.fillRect(1030, 300, 100, 160);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(120 + i * 240, 330 + i * 22, 150, 2);
  // The cliff: a dark headland with the tower on it, the focal point.
  // The ground runs down to the inventory strip, so the scene never gapes.
  ctx.fillStyle = PALETTE.cliffRock;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_TOP); ctx.lineTo(0, 430); ctx.lineTo(320, 400);
  ctx.lineTo(560, 430); ctx.lineTo(760, 380); ctx.lineTo(980, 400);
  ctx.lineTo(1280, 360); ctx.lineTo(1280, INVENTORY_TOP); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.cliffRockLight;
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(320, 440); ctx.lineTo(560, 470);
  ctx.lineTo(760, 420); ctx.lineTo(980, 440); ctx.lineTo(1280, 400);
  ctx.lineTo(1280, 470); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
  // The dirt path Wren walks, with a few stones and grass tufts.
  ctx.fillStyle = '#4a4034';
  ctx.beginPath();
  ctx.ellipse(640, 540, 620, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d5346';
  for (const [x, y, r] of [[180, 520, 5], [420, 560, 7], [760, 520, 5], [980, 570, 6], [1120, 520, 5]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#3a4a2e'; ctx.lineWidth = 2;
  for (const [x, y] of [[240, 500], [540, 590], [880, 500], [1180, 580]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 12); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 12); ctx.stroke();
  }
  // The lighthouse tower, tall and white-banded against the night.
  ctx.fillStyle = '#cfd3da';
  ctx.beginPath();
  ctx.moveTo(990, 400); ctx.lineTo(1010, 150); ctx.lineTo(1110, 150); ctx.lineTo(1130, 400); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(1002, 260, 116, 34);
  ctx.fillStyle = '#2b3247';
  ctx.fillRect(1000, 130, 120, 26);
  glow(ctx, 1060, 120, 90, state.flags.lampLit ? 'rgba(255, 200, 90, 0.85)' : 'rgba(255, 200, 90, 0.10)');
  ctx.fillStyle = state.flags.lampLit ? PALETTE.lampGold : '#3a4258';
  ctx.beginPath(); ctx.arc(1060, 118, 16, 0, Math.PI * 2); ctx.fill();
  // Tower door at the base.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(1024, 300, 72, 100);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(1030, 306, 60, 94);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath(); ctx.arc(1078, 352, 5, 0, Math.PI * 2); ctx.fill();
  // The rowboat, beached left.
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.moveTo(90, 460); ctx.quadraticCurveTo(185, 478, 280, 460);
  ctx.lineTo(265, 438); ctx.lineTo(105, 438); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(170, 438, 10, 22);
  // The cottage door, far left, to go back inside.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, 220, 60, 336);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(6, 232, 48, 324);
}

function drawLampRoom(ctx, state, dawn) {
  // The lamp room: dark iron and glass, the great lamp the focal point.
  vgrad(ctx, 0, 0, STAGE_WIDTH, 620, mix('#1a2036', '#4a2a44', dawn), mix('#232c52', '#8a5a3e', dawn));
  ctx.fillStyle = '#2c241c';
  ctx.fillRect(0, FLOOR_Y, STAGE_WIDTH, INVENTORY_TOP - FLOOR_Y);
  // Iron ribs up the walls, and a framed chart of the Gullrock coast.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (const x of [60, 420, 860, 1220]) ctx.fillRect(x, 0, 10, FLOOR_Y);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(330, 130, 110, 140);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(338, 138, 94, 124);
  ctx.fillStyle = '#1d4258';
  ctx.beginPath(); ctx.moveTo(350, 250); ctx.quadraticCurveTo(385, 200, 420, 250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.beginPath(); ctx.arc(385, 180, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('GULLROCK', 385, 160);
  // A coil of rope by the stairs.
  ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(1040, 452, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1040, 452, 10, 0, Math.PI * 2); ctx.stroke();
  // Round windows left and right, dawn breaking through them.
  for (const cx of [200, 1080]) {
    ctx.fillStyle = mix('#101830', '#e8a56b', dawn);
    ctx.beginPath(); ctx.arc(cx, 220, 90, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, 220, 90, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 90, 220); ctx.lineTo(cx + 90, 220); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 130); ctx.lineTo(cx, 310); ctx.stroke();
  }
  // The great lamp: brass base, glass lens, and the light itself.
  ctx.fillStyle = '#6b5a2e';
  ctx.fillRect(600, 440, 80, 30);
  ctx.fillStyle = '#8a7338';
  ctx.fillRect(580, 416, 120, 26);
  ctx.fillStyle = '#2b3247';
  ctx.fillRect(560, 150, 160, 320);
  ctx.fillStyle = 'rgba(180, 200, 230, 0.25)';
  ctx.fillRect(575, 165, 130, 290);
  // Diagonal glass highlights so the lens reads as glass, not a wall.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath();
  ctx.moveTo(590, 455); ctx.lineTo(660, 165); ctx.lineTo(690, 165); ctx.lineTo(620, 455);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a7338'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.moveTo(560, 190 + i * 70); ctx.lineTo(720, 190 + i * 70); ctx.stroke();
  }
  // The flame: dark until lit, then the whole room warms.
  if (state.flags.lampLit) {
    glow(ctx, 640, 320, 320, 'rgba(255, 190, 80, 0.55)');
    glow(ctx, 640, 320, 150, 'rgba(255, 220, 130, 0.8)');
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(640, 250); ctx.quadraticCurveTo(600, 320, 640, 380);
    ctx.quadraticCurveTo(680, 320, 640, 250); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(640, 290); ctx.quadraticCurveTo(618, 340, 640, 372);
    ctx.quadraticCurveTo(662, 340, 640, 290); ctx.closePath(); ctx.fill();
  } else if (state.flags.lampOiled) {
    ctx.fillStyle = 'rgba(120, 90, 40, 0.8)';
    ctx.beginPath(); ctx.arc(640, 330, 18, 0, Math.PI * 2); ctx.fill();
  }
  // Wick trimmer on its little table.
  ctx.fillStyle = '#4c3120';
  ctx.fillRect(850, 440, 150, 14);
  ctx.fillRect(862, 454, 12, 16);
  ctx.fillRect(976, 454, 12, 16);
  ctx.strokeStyle = '#c8c8c8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(890, 430); ctx.lineTo(960, 430); ctx.stroke();
  ctx.beginPath(); ctx.arc(895, 422, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(955, 422, 10, 0, Math.PI * 2); ctx.stroke();
  // Stairs down, far right.
  ctx.fillStyle = '#3a2a1c';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1080 + i * 18, 470 - i * 20, 170 - i * 18, 20);
}

// ---- Characters: they read by silhouette — Wren small and quick in teal
// with an amber scarf, Bram broad and stooped in brown with a grey beard. ----

function drawWren(ctx, state) {
  const p = state.player;
  const bob = p.walking ? Math.sin(p.bob) * 3 : 0;
  const x = p.x;
  const y = FLOOR_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.face, 1);
  // Legs, stepping while she walks.
  const step = p.walking ? Math.sin(p.bob) * 7 : 0;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(4 - step, 0); ctx.stroke();
  // Teal coat, flaring at the hem.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-16, -96); ctx.lineTo(16, -96); ctx.lineTo(22, -48); ctx.lineTo(-22, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#265757';
  ctx.fillRect(-22, -52, 44, 6);
  // Amber scarf, trailing as she moves.
  ctx.fillStyle = PALETTE.lampAmber;
  ctx.fillRect(-14, -102, 28, 9);
  ctx.beginPath();
  ctx.moveTo(-12, -96); ctx.lineTo(-30 - (p.walking ? 6 : 0), -84); ctx.lineTo(-12, -80);
  ctx.closePath(); ctx.fill();
  // Head and hair bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -116, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.beginPath(); ctx.arc(0, -120, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -134, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBram(ctx) {
  const x = 815;
  const y = FLOOR_Y;
  ctx.save();
  ctx.translate(x, y);
  // Broad brown coat, stooped shoulders.
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.moveTo(-26, -108); ctx.quadraticCurveTo(0, -122, 26, -108);
  ctx.lineTo(30, -20); ctx.lineTo(-30, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3624';
  ctx.fillRect(-30, -26, 60, 8);
  // Legs, planted.
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-10, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -20); ctx.lineTo(10, 0); ctx.stroke();
  // Head, grey beard, flat cap.
  ctx.fillStyle = '#d8a97e';
  ctx.beginPath(); ctx.arc(0, -128, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(-13, -122); ctx.quadraticCurveTo(0, -96, 13, -122);
  ctx.quadraticCurveTo(8, -106, 0, -106); ctx.quadraticCurveTo(-8, -106, -13, -122);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3624';
  ctx.beginPath(); ctx.arc(0, -140, 16, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-18, -142, 36, 6);
  // His walking stick, always in hand.
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(28, -110); ctx.lineTo(32, 0); ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, state) {
  const x = 360;
  const y = 412 + Math.sin(state.elapsed * 2) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(22, -12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.moveTo(30, -14); ctx.lineTo(42, -10); ctx.lineTo(30, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141a33';
  ctx.beginPath(); ctx.arc(24, -14, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8ccd8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-20, -20); ctx.lineTo(-8, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-6, 22); ctx.stroke();
  ctx.restore();
}

// ---- Item icons, drawn small for the inventory strip. ----

function drawMatchesBox(ctx, x, y) {
  ctx.fillStyle = '#a33327';
  ctx.fillRect(x, y, 42, 20);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x + 3, y + 3, 36, 14);
  ctx.fillStyle = '#a33327';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', x + 21, y + 13);
}

function drawKettle(ctx, x, y) {
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.arc(x, y + 12, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#555';
  ctx.fillRect(x - 6, y - 8, 12, 10);
  ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x - 18, y + 8, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
}

function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'oil') {
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(18, 14, 28, 36);
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(24, 4, 16, 12);
    ctx.fillStyle = '#c98a3e';
    ctx.beginPath(); ctx.moveTo(46, 20); ctx.lineTo(58, 8); ctx.lineTo(58, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 32, 34);
  } else if (id === 'matches') {
    drawMatchesBox(ctx, 14, 22);
  } else if (id === 'tea') {
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(18, 16, 28, 30);
    ctx.strokeStyle = '#f2e3c2'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(48, 30, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, 24); ctx.lineTo(44, 24); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(26, 32, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, 32); ctx.lineTo(56, 32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, 32); ctx.lineTo(50, 42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(56, 32); ctx.lineTo(56, 42); ctx.stroke();
  }
  ctx.restore();
}

// ---- Hotspot markers: a pulsing golden sparkle so every usable spot
// reads as usable even before the cursor reaches it. ----

function drawHotspotMarkers(ctx, state, time) {
  const scene = SCENES[state.scene];
  for (const h of scene.hotspots) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const pulse = 0.55 + 0.35 * Math.sin(time * 2.4 + h.x);
    ctx.fillStyle = `rgba(255, 210, 122, ${pulse})`;
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255, 210, 122, ${pulse * 0.8})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 11 + Math.sin(time * 2.4 + h.x) * 2, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---- UI: dawn meter, toast, dialogue, inventory, cursor label. ----

function drawDawnMeter(ctx, state) {
  const w = 340;
  const x = (STAGE_WIDTH - w) / 2;
  const y = 14;
  const ratio = 1 - state.dawnLeft / DAWN_SECONDS;
  ctx.fillStyle = 'rgba(10, 12, 26, 0.7)';
  roundRect(ctx, x - 8, y - 6, w + 16, 30, 8); ctx.fill();
  ctx.fillStyle = '#1a2340';
  roundRect(ctx, x, y, w, 12, 6); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2c3a6b');
  g.addColorStop(1, '#ff9a3c');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, Math.max(4, w * ratio), 12, 6); ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  const mins = Math.floor(state.dawnLeft / 60);
  const secs = Math.ceil(state.dawnLeft % 60);
  ctx.fillText(`DAWN IN ${mins}:${String(secs).padStart(2, '0')}`, STAGE_WIDTH / 2, y + 30);
}

function drawToast(ctx, state) {
  if (!state.toast || state.elapsed > state.toastUntil) return;
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 28;
  ctx.fillStyle = 'rgba(10, 12, 26, 0.78)';
  roundRect(ctx, (STAGE_WIDTH - w) / 2, 52, w, 32, 8); ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, STAGE_WIDTH / 2, 74);
}

function drawDialogue(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  const [speaker, text] = line;
  ctx.fillStyle = PALETTE.uiPanel;
  roundRect(ctx, 90, DIALOGUE_TOP, STAGE_WIDTH - 180, 130, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.uiEdge; ctx.lineWidth = 2;
  roundRect(ctx, 90, DIALOGUE_TOP, STAGE_WIDTH - 180, 130, 12); ctx.stroke();
  ctx.fillStyle = PALETTE.lampGold;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(speaker, 116, DIALOGUE_TOP + 30);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, text, 116, DIALOGUE_TOP + 58, STAGE_WIDTH - 232, 26);
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue \u25B8', STAGE_WIDTH - 116, DIALOGUE_TOP + 114);
}

/** Word-wrap a paragraph into lines inside a width. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.uiPanel;
  ctx.fillRect(0, INVENTORY_TOP, STAGE_WIDTH, INVENTORY_HEIGHT);
  ctx.strokeStyle = PALETTE.uiEdge; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY_TOP); ctx.lineTo(STAGE_WIDTH, INVENTORY_TOP); ctx.stroke();
  ctx.fillStyle = '#c8b898';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WREN\u2019S PACK', 24, INVENTORY_TOP + 30);
  const slot = 64;
  const gap = 12;
  let x = 170;
  for (let i = 0; i < 6; i += 1) {
    const id = state.inventory[i];
    const selected = id !== undefined && state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 179, 71, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, x, INVENTORY_TOP + 12, slot, slot, 8); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.lampGold : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, x, INVENTORY_TOP + 12, slot, slot, 8); ctx.stroke();
    if (id) drawItemIcon(ctx, id, x, INVENTORY_TOP + 12, slot);
    x += slot + gap;
  }
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  if (state.inventory.length === 0) {
    ctx.fillText('Empty for now \u2014 click things in the scene to pick them up.', 700, INVENTORY_TOP + 52);
  } else if (state.selected) {
    ctx.fillText(`${ITEMS[state.selected].name} \u2014 click something in the scene to use it, or click it again to put it away.`, 700, INVENTORY_TOP + 52);
  } else {
    ctx.fillText('Click an item to hold it out, then click something in the scene.', 700, INVENTORY_TOP + 52);
  }
}

function drawCursorLabel(ctx, state, hover) {
  if (!hover || state.dialogue) return;
  const label = hover.selectedItem ? `Use ${ITEMS[hover.selectedItem].name} on ${hover.label}` : `${hover.verb} ${hover.label}`;
  ctx.font = 'bold 15px sans-serif';
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(hover.x + 14, 8), STAGE_WIDTH - w - 8);
  const y = Math.min(hover.y - 34, STAGE_HEIGHT - 40);
  ctx.fillStyle = 'rgba(10, 12, 26, 0.85)';
  roundRect(ctx, x, y, w, 28, 7); ctx.fill();
  ctx.strokeStyle = PALETTE.lampGold; ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, 28, 7); ctx.stroke();
  ctx.fillStyle = '#ffd27a';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 12, y + 19);
}

// ---- Title and end screens. ----

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 22, 0.82)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  glow(ctx, STAGE_WIDTH / 2, 240, 260, 'rgba(255, 190, 80, 0.25)');
  ctx.fillStyle = PALETTE.lampGold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lighthouse Keeper\u2019s', STAGE_WIDTH / 2, 210);
  ctx.fillText('Last Night', STAGE_WIDTH / 2, 272);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('Gullrock Light \u2014 one keeper, one dark lamp, one dawn.', STAGE_WIDTH / 2, 322);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click to walk. Click things to use them. Click people to talk.', STAGE_WIDTH / 2, 372);
  ctx.fillText('Relight the great lamp before dawn breaks.', STAGE_WIDTH / 2, 402);
  ctx.fillStyle = PALETTE.lampAmber;
  roundRect(ctx, STAGE_WIDTH / 2 - 130, 450, 260, 56, 10); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Begin the night', STAGE_WIDTH / 2, 486);
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '14px sans-serif';
  ctx.fillText('A point-and-click adventure \u00B7 sound on, but optional \u00B7 M to mute', STAGE_WIDTH / 2, 560);
}

function drawEnd(ctx, state) {
  const won = state.screen === 'win';
  ctx.fillStyle = won ? 'rgba(20, 14, 4, 0.55)' : 'rgba(8, 10, 22, 0.78)';
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  if (won) glow(ctx, STAGE_WIDTH / 2, 300, 340, 'rgba(255, 200, 90, 0.4)');
  ctx.fillStyle = won ? PALETTE.lampGold : '#c8ccd8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'The Lamp Is Lit' : 'Dawn Breaks Dark', STAGE_WIDTH / 2, 250);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 22px Georgia, serif';
  if (won) {
    ctx.fillText('The light turns, steady as a heartbeat, and the ships find their way home.', STAGE_WIDTH / 2, 310);
    ctx.fillText(`Wren relit Gullrock Light with ${Math.ceil(state.dawnLeft)} seconds of night to spare.`, STAGE_WIDTH / 2, 344);
    ctx.fillText('Bram is already writing it in the logbook.', STAGE_WIDTH / 2, 378);
  } else {
    ctx.fillText('The sun comes up over a dark tower, and the ships pass Gullrock blind.', STAGE_WIDTH / 2, 310);
    ctx.fillText('Bram puts a hand on your shoulder. \u201CTomorrow night, then. We try again.\u201D', STAGE_WIDTH / 2, 344);
  }
  ctx.fillStyle = PALETTE.lampAmber;
  roundRect(ctx, STAGE_WIDTH / 2 - 130, 430, 260, 56, 10); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Play again', STAGE_WIDTH / 2, 466);
}

// ---- The main draw: scene, characters, markers, UI, overlays. ----
export function draw(ctx, state, hover, time) {
  const dawn = state.screen === 'play' || state.screen === 'win' || state.screen === 'lose'
    ? 1 - state.dawnLeft / DAWN_SECONDS : 0;
  if (state.scene === SCENE_COTTAGE) drawCottage(ctx, state, dawn);
  else if (state.scene === SCENE_CLIFF) drawCliff(ctx, state, dawn);
  else drawLampRoom(ctx, state, dawn);

  if (state.scene === SCENE_COTTAGE) drawBram(ctx);
  if (state.scene === SCENE_CLIFF) drawGull(ctx, state);
  drawWren(ctx, state);

  if (state.screen === 'play') drawHotspotMarkers(ctx, state, time);
  drawDawnMeter(ctx, state);
  drawToast(ctx, state);
  if (state.screen === 'play') drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawCursorLabel(ctx, state, hover);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'win' || state.screen === 'lose') drawEnd(ctx, state);

  // Vignette: the frame darkens at the edges, like an old photograph.
  const vg = ctx.createRadialGradient(
    STAGE_WIDTH / 2, STAGE_HEIGHT / 2, STAGE_HEIGHT * 0.45,
    STAGE_WIDTH / 2, STAGE_HEIGHT / 2, STAGE_HEIGHT * 0.85,
  );
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}
