// input.js — the mouse and keyboard: hover a hotspot and the cursor says
// what answers back; click the floor and Wren walks there at once; click a
// hotspot and she walks to it and uses it without a second click. Clicking
// an inventory item holds it out; clicking it again puts it away.
import { FLOOR_Y, INVENTORY_TOP, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { HOTSPOT_STAND_X, SCENES } from './data.js';
import { advanceDialogue, inDialogue, useHotspot } from './state.js';
import { ensureAudio, playPickup, playSelect, playStep, playThunk, toggleMute } from './audio.js';

const MUTE_BUTTON = { x: 1204, y: 8, w: 68, h: 30 };

/** Convert a mouse event on the canvas to stage coordinates (1280x720). */
export function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
  };
}

/** The hotspot under a stage point, or null. Hotspots win over the floor. */
export function hotspotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  const scene = SCENES[state.scene];
  for (let i = scene.hotspots.length - 1; i >= 0; i -= 1) {
    const h = scene.hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** The inventory slot under a stage point, or -1. */
export function slotAt(state, x, y) {
  if (y < INVENTORY_TOP + 12 || y > INVENTORY_TOP + 76) return -1;
  const slot = 64;
  const gap = 12;
  const start = 170;
  const index = Math.floor((x - start) / (slot + gap));
  if (index < 0 || index >= 6) return -1;
  const within = (x - start) % (slot + gap);
  if (within > slot) return -1;
  return index;
}

/** What the cursor should say at this point: a hotspot, a slot, or nothing. */
export function hoverAt(state, x, y) {
  if (state.screen !== 'play') return null;
  if (inDialogue(state)) return null;
  const slot = slotAt(state, x, y);
  if (slot >= 0 && state.inventory[slot]) {
    return { kind: 'slot', slot, label: state.inventory[slot], verb: 'Hold', x, y };
  }
  const h = hotspotAt(state, x, y);
  if (h) {
    return { kind: 'hotspot', id: h.id, label: h.label, verb: h.verb, x, y, selectedItem: state.selected };
  }
  return null;
}

/** Start Wren walking toward a stage x, facing the way she goes. */
export function walkTo(state, x) {
  const p = state.player;
  p.targetX = Math.max(40, Math.min(STAGE_WIDTH - 40, x));
  p.walking = true;
  p.face = p.targetX >= p.x ? 1 : -1;
}

/** Step the walk forward by dt seconds; returns true while still walking. */
export function stepWalk(state, dt) {
  const p = state.player;
  if (!p.walking) return false;
  const speed = 300;
  const dx = p.targetX - p.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    p.x = p.targetX;
    p.walking = false;
    return false;
  }
  p.x += Math.sign(dx) * step;
  p.bob += dt * 11;
  // A footstep each half-bob: deterministic, no randomness in the loop.
  const phase = Math.floor(p.bob / Math.PI);
  if (phase !== p.stepPhase) {
    p.stepPhase = phase;
    playStep();
  }
  return true;
}

/**
 * Handle one click on the canvas. Returns an object describing what the
 * click did, so main.js can play the right sound: { kind } where kind is
 * 'dialogue' | 'walk' | 'hotspot' | 'slot' | 'mute' | 'title' | 'restart' |
 * 'none'. A hotspot click queues the action: Wren walks there first, and
 * input.js's update() below fires it the moment she arrives.
 */
export function handleClick(state, canvas, event) {
  ensureAudio();
  const { x, y } = toStage(canvas, event);

  // The mute button is always live, even on the title screen.
  if (x >= MUTE_BUTTON.x && x <= MUTE_BUTTON.x + MUTE_BUTTON.w
    && y >= MUTE_BUTTON.y && y <= MUTE_BUTTON.y + MUTE_BUTTON.h) {
    toggleMute();
    return { kind: 'mute' };
  }

  if (state.screen === 'title') {
    if (x >= STAGE_WIDTH / 2 - 130 && x <= STAGE_WIDTH / 2 + 130 && y >= 450 && y <= 506) {
      state.screen = 'play';
      return { kind: 'title' };
    }
    return { kind: 'none' };
  }

  if (state.screen === 'win' || state.screen === 'lose') {
    if (x >= STAGE_WIDTH / 2 - 130 && x <= STAGE_WIDTH / 2 + 130 && y >= 430 && y <= 486) {
      return { kind: 'restart' };
    }
    return { kind: 'none' };
  }

  // Dialogue open: any click advances it (the box fills the lower scene).
  if (inDialogue(state)) {
    advanceDialogue(state);
    return { kind: 'dialogue' };
  }

  // Inventory: click an item to hold it out, click it again to put it away.
  const slot = slotAt(state, x, y);
  if (slot >= 0 && state.inventory[slot]) {
    const id = state.inventory[slot];
    state.selected = state.selected === id ? null : id;
    playSelect();
    return { kind: 'slot' };
  }

  // Hotspot: walk to it, then use it (with the held item, if any).
  const h = hotspotAt(state, x, y);
  if (h) {
    const standX = HOTSPOT_STAND_X[h.id] ?? h.x + h.w / 2;
    walkTo(state, standX);
    state.pendingAction = { hotspotId: h.id, item: state.selected };
    return { kind: 'hotspot' };
  }

  // Bare floor: just walk there.
  if (y >= 120 && y < FLOOR_Y + 40) {
    walkTo(state, x);
    state.pendingAction = null;
    return { kind: 'walk' };
  }
  return { kind: 'none' };
}

/** Each frame: finish a queued hotspot action once Wren has arrived. */
export function updatePending(state) {
  if (!state.pendingAction || state.player.walking) return;
  const action = state.pendingAction;
  state.pendingAction = null;
  const before = state.screen;
  useHotspot(state, action.hotspotId, action.item);
  if (state.screen === before && state.screen === 'play') {
    if (action.item) playThunk();
  }
}

/** Keyboard: M mutes, Space/Enter advances dialogue or starts the game. */
export function handleKey(state, event) {
  if (event.key === 'm' || event.key === 'M') {
    toggleMute();
    return;
  }
  if ((event.key === ' ' || event.key === 'Enter') && state.screen === 'title') {
    state.screen = 'play';
    return;
  }
  if ((event.key === ' ' || event.key === 'Enter') && inDialogue(state)) {
    advanceDialogue(state);
  }
}
