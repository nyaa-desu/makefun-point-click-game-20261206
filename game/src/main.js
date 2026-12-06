// main.js — the boot and the frame loop. It owns the canvas, the clock,
// and the hover state; everything else lives in the module it is named for.
// A ?shot= URL stages a deterministic screenshot state instead of the
// title screen, so each screenshot is a plain page load.
import { STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { draw } from './render.js';
import { handleClick, handleKey, hoverAt, stepWalk, toStage, updatePending } from './input.js';
import { newGame, tickDawn } from './state.js';
import { stageShot } from './shots.js';
import { ensureAudio, isMuted, playLampLit, playWin } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

canvas.width = STAGE_WIDTH;
canvas.height = STAGE_HEIGHT;

let state = newGame();
let hover = null;
let lastTime = performance.now();
let wasLit = false;

// A read-only handle for playtesting and debugging (no network, no secrets):
// window.__game.state is the live game state, window.__game.newGame restarts.
window.__game = {
  get state() { return state; },
  newGame,
};

// A ?shot= URL stages a screenshot state; anything else is the title.
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'), state);
}

function setStatus(text) {
  if (status) status.textContent = text;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.elapsed += dt;

  stepWalk(state, dt);
  updatePending(state);
  tickDawn(state, dt);

  // The lamp catching plays its little arpeggio once, the moment it lights.
  if (state.flags.lampLit && !wasLit) {
    wasLit = true;
    playLampLit();
    if (state.screen === 'win') playWin();
  }
  if (!state.flags.lampLit) wasLit = false;

  draw(ctx, state, hover, state.elapsed);
  drawMuteButton(ctx);
  requestAnimationFrame(frame);
}

function drawMuteButton(ctx) {
  ctx.fillStyle = 'rgba(10, 12, 26, 0.7)';
  ctx.beginPath();
  ctx.roundRect(1204, 8, 68, 30, 7);
  ctx.fill();
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(1204, 8, 68, 30, 7);
  ctx.stroke();
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isMuted() ? 'MUTE \u2715' : 'SOUND \u266A', 1238, 27);
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toStage(canvas, event);
  hover = hoverAt(state, x, y);
  canvas.style.cursor = hover ? 'pointer' : 'default';
  if (hover && hover.kind === 'hotspot') {
    setStatus(`${hover.verb} ${hover.label}`);
  } else if (hover && hover.kind === 'slot') {
    setStatus(`Hold ${hover.label}`);
  }
});

canvas.addEventListener('click', (event) => {
  ensureAudio();
  const result = handleClick(state, canvas, event);
  if (result.kind === 'restart') {
    state = newGame();
    state.screen = 'play';
    hover = null;
  } else if (result.kind === 'title') {
    setStatus('The night begins. The lamp is out; dawn is coming.');
  }
});

window.addEventListener('keydown', (event) => handleKey(state, event));

requestAnimationFrame(frame);
