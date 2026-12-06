// shots.js — the deterministic ?shot= states behind the four screenshots.
// Each one sets the real game state to a moment a player can reach by
// playing, so every screenshot is a plain page load of the game's own code:
//   start  — the cottage, oil and matches already in hand, Bram mid-line
//   talk   — Bram remembering the tea, key in Wren's pack
//   puzzle — the lamp room, oil poured, match held out over the great lamp
//   win    — the lamp lit, dawn breaking gold through the windows
import { SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP } from './config.js';
import { BRAM_LINES } from './data.js';
import { startDialogue } from './state.js';

/** Stage `state` for the named shot; any unknown name is the cover. */
export function stageShot(name, state) {
  state.screen = 'play';
  state.dawnLeft = 190;
  if (name === 'talk') {
    state.scene = SCENE_COTTAGE;
    state.player.x = 700;
    state.player.targetX = 700;
    state.player.face = 1;
    state.inventory = ['oil', 'matches', 'key'];
    state.selected = 'key';
    state.flags.metBram = true;
    state.flags.teaGiven = true;
    state.flags.askedStorm = true;
    startDialogue(state, BRAM_LINES.afterTea);
    return;
  }
  if (name === 'puzzle') {
    state.scene = SCENE_LAMP;
    // Beside the lamp, not in front of it, reaching toward the wick.
    state.player.x = 790;
    state.player.targetX = 790;
    state.player.face = -1;
    state.inventory = ['matches', 'key'];
    state.selected = 'matches';
    state.flags.metBram = true;
    state.flags.teaGiven = true;
    state.flags.lampOiled = true;
    state.dawnLeft = 96;
    startDialogue(state, [['Wren', 'The wick catches \u2014 hold steady, hold steady\u2026']]);
    return;
  }
  if (name === 'win') {
    state.scene = SCENE_LAMP;
    // Left of the "Play again" button, facing the lamp she lit.
    state.player.x = 420;
    state.player.targetX = 420;
    state.player.face = 1;
    state.inventory = ['key'];
    state.selected = null;
    state.flags.metBram = true;
    state.flags.teaGiven = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.dawnLeft = 41;
    state.screen = 'win';
    return;
  }
  // start (the cover): cottage, two objects in the pack, Bram talking.
  state.scene = SCENE_COTTAGE;
  state.player.x = 640;
  state.player.targetX = 640;
  state.player.face = 1;
  state.inventory = ['oil', 'matches'];
  state.selected = null;
  state.flags.metBram = true;
  startDialogue(state, [
    ['Bram', 'The lamp is OUT, and dawn is coming. Oil\u2019s in the cupboard, matches on the mantel.'],
  ]);
}
