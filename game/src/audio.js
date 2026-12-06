// audio.js — every sound in the game is a WebAudio oscillator, made on the
// spot: no audio files, no network, nothing to load. Sound starts only
// after the player's first click (browsers demand a gesture), and the mute
// button in the corner silences it all.
let context = null;
let muted = false;

/** True once the player has clicked somewhere and audio is allowed. */
export function audioReady() {
  return context !== null;
}

/** Create the audio context on the first user gesture. Safe to call often. */
export function ensureAudio() {
  if (context !== null) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    context = new AudioContext();
  } catch {
    context = null;
  }
}

/** Flip the mute; returns the new muted state for the button label. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** Is sound currently muted? */
export function isMuted() {
  return muted;
}

/** One short tone: a frequency, a length in seconds, a wave shape, a gain. */
function blip(frequency, seconds, type, gain) {
  if (context === null || muted) return;
  try {
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, context.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, context.currentTime + seconds);
    osc.connect(amp);
    amp.connect(context.destination);
    osc.start();
    osc.stop(context.currentTime + seconds);
  } catch {
    // Sound is garnish: a failed blip never stops the game.
  }
}

/** A footstep tick while Wren walks. */
export function playStep() {
  blip(190, 0.05, 'triangle', 0.03);
}

/** The soft click of picking something up. */
export function playPickup() {
  blip(660, 0.12, 'sine', 0.08);
  window.setTimeout(() => blip(880, 0.14, 'sine', 0.08), 70);
}

/** A lighter tick for holding an inventory item out (and putting it away). */
export function playSelect() {
  blip(520, 0.07, 'sine', 0.05);
}

/** A low thunk for a locked door or a wrong item. */
export function playThunk() {
  blip(120, 0.16, 'square', 0.05);
}

/** The lamp catching: a rising little arpeggio, then a warm held note. */
export function playLampLit() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((note, i) => {
    window.setTimeout(() => blip(note, 0.35, 'sine', 0.09), i * 110);
  });
  window.setTimeout(() => blip(1318, 0.9, 'sine', 0.05), 460);
}

/** The win fanfare: the same arpeggio, stretched out over the dawn. */
export function playWin() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((note, i) => {
    window.setTimeout(() => blip(note, 0.5, 'triangle', 0.07), i * 140);
  });
}
