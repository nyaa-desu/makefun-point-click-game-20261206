// state.js — the whole game state in one plain object, and every rule that
// changes it: walking, inventory, dialogue, the dawn timer, and what each
// hotspot does when Wren reaches it (with or without an item in hand).
import { DAWN_SECONDS, SCENE_COTTAGE, SCENE_CLIFF, SCENE_LAMP } from './config.js';
import { BRAM_LINES, GULL_LINES, ITEMS, STORM_LINES, logbookPage } from './data.js';

/** A fresh game: Wren at the cottage door, dawn four minutes out, lamp dark. */
export function newGame() {
  return {
    screen: 'title', // title | play | win | lose
    scene: SCENE_COTTAGE,
    player: { x: 620, y: 0, targetX: 620, walking: false, face: 1, bob: 0, stepPhase: 0 },
    inventory: [], // item ids, in the order Wren picked them up
    selected: null, // the item id Wren is holding out, or null
    flags: {
      metBram: false,
      teaGiven: false,
      askedStorm: false,
      lampOiled: false,
      lampLit: false,
      gullTalked: false,
    },
    dawnLeft: DAWN_SECONDS,
    dialogue: null, // { speaker, lines, index } while a conversation is open
    pendingAction: null, // hotspot action waiting for Wren to walk there
    toast: null, // one short line shown over the scene ("Picked up the oil can")
    toastUntil: 0,
    elapsed: 0,
    gullLine: 0,
  };
}

/** True while a dialogue box is open: clicks advance it instead of moving. */
export function inDialogue(state) {
  return state.dialogue !== null;
}

/** Does Wren already carry this item? */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Give Wren an item (once) and flash its name over the scene. */
export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  state.selected = id;
  showToast(state, `Picked up: ${ITEMS[id].name}`);
}

/** Take an item away (the tea is drunk, the oil is poured). */
export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/** Show a short line over the scene for two seconds. */
export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = state.elapsed + 2;
}

/** Open a dialogue box; the lines play one click at a time. */
export function startDialogue(state, lines) {
  state.dialogue = { lines, index: 0 };
}

/** Advance the open dialogue; returns true when it just closed. */
export function advanceDialogue(state) {
  if (!state.dialogue) return true;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return true;
  }
  return false;
}

/** The line currently on screen, or null outside dialogue. */
export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index];
}

// ---- The dawn clock: it runs only while Wren is playing, never on the
// title screen, never while she is reading or talking, and never after the
// lamp is lit. When it hits zero, dawn breaks and the lamp is still dark. ----
export function tickDawn(state, dt) {
  if (state.screen !== 'play' || state.dialogue) return;
  state.dawnLeft -= dt;
  if (state.dawnLeft <= 0) {
    state.dawnLeft = 0;
    state.screen = 'lose';
  }
}

// ---- Bram remembers: which of his visits this is. ----
export function bramVisit(state) {
  if (state.flags.lampLit) return BRAM_LINES.afterWin;
  if (state.flags.teaGiven) {
    return hasItem(state, 'key') ? BRAM_LINES.hasKey : BRAM_LINES.afterTea;
  }
  if (state.flags.metBram) return BRAM_LINES.noTeaYet;
  state.flags.metBram = true;
  return BRAM_LINES.first;
}

// ---- What happens when Wren reaches a hotspot. `item` is the selected
// inventory item she is holding out, or null. Returns nothing; it changes
// the state (dialogue, items, scene, screen) directly. ----
export function useHotspot(state, hotspotId, item) {
  const f = state.flags;
  switch (hotspotId) {
    case 'cupboard': {
      if (hasItem(state, 'oil')) {
        startDialogue(state, [['Wren', 'The cupboard\u2019s empty now. Just dust and one very old biscuit.']]);
      } else {
        giveItem(state, 'oil');
        startDialogue(state, [['Wren', 'The oil can. Heavy, full, and it smells like every summer I never had.']]);
      }
      break;
    }
    case 'mantel': {
      if (hasItem(state, 'matches')) {
        startDialogue(state, [['Wren', 'Just soot and a photograph of a much younger Bram, holding a much bigger fish.']]);
      } else {
        giveItem(state, 'matches');
        startDialogue(state, [['Wren', 'Storm matches, long as my finger. Bram strikes them on anything, even his boot.']]);
      }
      break;
    }
    case 'kettle': {
      if (f.teaGiven) {
        startDialogue(state, [['Wren', 'The kettle\u2019s empty. Bram drank it all. Old men and their tea.']]);
      } else if (hasItem(state, 'tea')) {
        startDialogue(state, [['Wren', 'I\u2019ve already got his mug. Better take it to him while it\u2019s hot.']]);
      } else {
        giveItem(state, 'tea');
        startDialogue(state, [['Wren', 'One mug of Bram\u2019s tea, strong enough to stand a spoon in.']]);
      }
      break;
    }
    case 'bram': {
      if (item === 'tea') {
        takeItem(state, 'tea');
        f.teaGiven = true;
        f.metBram = true;
        giveItem(state, 'key');
        startDialogue(state, BRAM_LINES.afterTea);
      } else if (!f.askedStorm && f.metBram && !f.teaGiven) {
        f.askedStorm = true;
        startDialogue(state, STORM_LINES);
      } else {
        startDialogue(state, bramVisit(state));
      }
      break;
    }
    case 'logbook': {
      const page = logbookPage(state);
      startDialogue(state, page.map((line) => ['Logbook', line]));
      break;
    }
    case 'door': {
      state.scene = SCENE_CLIFF;
      state.player.x = 130;
      state.player.targetX = 130;
      showToast(state, 'The Cliff Path \u2014 the tower stands against the night');
      break;
    }
    case 'backDoor': {
      state.scene = SCENE_COTTAGE;
      state.player.x = 1080;
      state.player.targetX = 1080;
      break;
    }
    case 'boat': {
      startDialogue(state, [['Wren', 'Bram\u2019s rowboat. He says it leaks \u201conly on the wet days\u201d.']]);
      break;
    }
    case 'gull': {
      const line = GULL_LINES[state.gullLine % GULL_LINES.length];
      state.gullLine += 1;
      f.gullTalked = true;
      startDialogue(state, [line]);
      break;
    }
    case 'towerDoor': {
      if (item === 'key' || hasItem(state, 'key')) {
        takeItem(state, 'key');
        state.scene = SCENE_LAMP;
        state.player.x = 1160;
        state.player.targetX = 640;
        showToast(state, 'The Lamp Room \u2014 the great lamp waits, dark and patient');
      } else {
        startDialogue(state, [['Wren', 'Locked. The brass key opens it \u2014 and the brass key is in Bram\u2019s coat pocket.']]);
      }
      break;
    }
    case 'window': {
      const left = Math.ceil(state.dawnLeft);
      startDialogue(state, [['Wren', `The sea is black glass. Dawn in about ${left} seconds \u2014 and the lamp still dark.`]]);
      break;
    }
    case 'greatLamp': {
      if (f.lampLit) {
        startDialogue(state, [['Wren', 'The lamp turns, steady as a heartbeat. Ships out there can see us now.']]);
      } else if (item === 'matches' && f.lampOiled) {
        f.lampLit = true;
        state.screen = 'win';
      } else if (item === 'matches') {
        startDialogue(state, [['Wren', 'No oil in her yet \u2014 a match would just singe my eyebrows. Oil first.']]);
      } else if (item === 'oil') {
        takeItem(state, 'oil');
        f.lampOiled = true;
        startDialogue(state, [['Wren', 'Oil glugs into the reservoir. She\u2019s ready. Now the match.']]);
      } else if (f.lampOiled) {
        startDialogue(state, [['Wren', 'She\u2019s oiled and waiting. I need the matches.']]);
      } else {
        startDialogue(state, [['Wren', 'The great lamp, dark and cold. She needs oil first, then a match.']]);
      }
      break;
    }
    case 'trimmer': {
      startDialogue(state, [['Wren', 'Bram\u2019s wick trimmer. He trimmed the wick himself, before I arrived. One less job.']]);
      break;
    }
    case 'stairs': {
      state.scene = SCENE_CLIFF;
      state.player.x = 950;
      state.player.targetX = 950;
      break;
    }
    default: {
      break;
    }
  }
}
