// data.js — the story of "The Lighthouse Keeper's Last Night": every item,
// every line of dialogue, and what each hotspot does. No logic lives here;
// state.js and input.js read these tables and act on them.

// ---- Items: what Wren can carry. Each has an id, a name, and a one-line look. ----
export const ITEMS = {
  oil: {
    id: 'oil',
    name: 'Oil can',
    look: 'A dented tin can, sloshing with lamp oil. Smells of the sea and old summers.',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    look: 'A box of long storm matches. Bram strikes them on anything, even his boot.',
  },
  tea: {
    id: 'tea',
    name: 'Mug of tea',
    look: 'Bram\u2019s tea, strong enough to stand a spoon in. Still steaming.',
  },
  key: {
    id: 'key',
    name: 'Brass key',
    look: 'The lamp-room key, warm from Bram\u2019s coat pocket. It has hung here forty years.',
  },
};

// ---- Bram remembers: his lines change with what Wren has already done. ----
// talkBram(state) in state.js picks the right block; each block is one visit.
export const BRAM_LINES = {
  // First meeting, before Wren has done anything.
  first: [
    ['Bram', 'So. You\u2019re the new keeper. Wren, is it?'],
    ['Bram', 'Then listen close, because the lamp is OUT, and dawn is coming.'],
    ['Wren', 'Out? On my first night?'],
    ['Bram', 'Aye. The wick\u2019s trimmed, but she needs oil, and a match, and the lamp-room door is locked.'],
    ['Bram', 'Oil\u2019s in the cupboard. Matches on the mantel. The key\u2026 well. The key is in my coat pocket.'],
    ['Wren', 'And your coat pocket is\u2026?'],
    ['Bram', 'On my back, girl. And my tea\u2019s gone cold. An old man thinks better with a warm mug.'],
  ],
  // After Wren brings the tea: Bram remembers the kindness, and the key is hers.
  afterTea: [
    ['Bram', 'Ahh. That\u2019s the stuff. You\u2019re alright, Wren.'],
    ['Bram', 'Here \u2014 the brass key. Lamp room, top of the tower. Mind the last step, it bites.'],
    ['Bram', 'Oil in the lamp first, then the match. Never the match first. You\u2019ll singe your eyebrows off.'],
    ['Wren', 'Oil, then match. Got it.'],
    ['Bram', 'And Wren? If the gull on the cliff talks to you, don\u2019t answer. He owes me money.'],
  ],
  // Wren talks again with the key already in hand.
  hasKey: [
    ['Bram', 'The key\u2019s yours now. Up the cliff, through the tower door, oil then match.'],
    ['Bram', 'Dawn won\u2019t wait for either of us, so don\u2019t stand here chatting to an old man.'],
  ],
  // Wren talks again before bringing tea.
  noTeaYet: [
    ['Bram', 'Kettle\u2019s on the stove. A mug for an old man, and the key is yours.'],
    ['Bram', 'I\u2019m not bribing you. I\u2019m investing. There\u2019s a difference.'],
  ],
  // After the lamp is lit, if Wren comes back down.
  afterWin: [
    ['Bram', 'Look at that. The light\u2019s turning, steady as a heartbeat.'],
    ['Bram', 'Forty years I kept her, and on your first night you did what I couldn\u2019t.'],
    ['Bram', 'You\u2019ll do, Wren. You\u2019ll do just fine.'],
  ],
};

// The storm story: Bram tells it once, and the logbook keeps it afterwards.
export const STORM_LINES = [
  ['Bram', 'The storm of \u201962? Took the old lamp clean off its mount.'],
  ['Bram', 'I held the wick with my bare hands till morning. Still got the scar. See?'],
  ['Wren', 'That\u2019s\u2026 actually a very cool scar.'],
  ['Bram', 'Aye. Don\u2019t tell the gull. He\u2019s jealous of it.'],
];

// The logbook on Bram's desk: a scene worth re-reading — its page changes
// with what Wren has done, because Bram writes in it while she works.
export function logbookPage(state) {
  const lines = [
    'KEEPER\u2019S LOG \u2014 GULLROCK LIGHT',
    'Night of the handover. New keeper: Wren.',
  ];
  if (state.flags.askedStorm) {
    lines.push('Told her about the storm of \u201962. She laughed at the gull story.');
  }
  if (state.flags.teaGiven) {
    lines.push('Wren brought tea. Good kid. Gave her the brass key.');
  } else {
    lines.push('She hasn\u2019t brought the tea yet. The key stays in my pocket.');
  }
  if (state.flags.lampLit) {
    lines.push('THE LAMP IS LIT. First night, and she did it. \u2014 B.');
  } else {
    lines.push('Lamp still dark. Dawn coming. Write faster, old man.');
  }
  return lines;
}

// One-liners for the gull, the cliff's only other resident.
export const GULL_LINES = [
  ['Gull', 'Kree! (Translation: the key is not in the nest. Stop looking.)'],
  ['Gull', 'Kree kree! (Translation: Bram owes ME money.)'],
];

// ---- Scenes: each hotspot is a rectangle Wren can walk to and use. ----
// label is what the cursor says; verb is the action word in the tooltip.
export const SCENES = {
  cottage: {
    id: 'cottage',
    name: 'The Keeper\u2019s Cottage',
    hotspots: [
      { id: 'cupboard', x: 70, y: 170, w: 150, h: 260, label: 'Cupboard', verb: 'Open' },
      { id: 'mantel', x: 280, y: 250, w: 200, h: 60, label: 'Mantel', verb: 'Take' },
      { id: 'kettle', x: 540, y: 360, w: 140, h: 110, label: 'Kettle', verb: 'Pour' },
      { id: 'bram', x: 750, y: 300, w: 130, h: 170, label: 'Old Bram', verb: 'Talk' },
      { id: 'logbook', x: 930, y: 400, w: 160, h: 70, label: 'Logbook', verb: 'Read' },
      { id: 'door', x: 1130, y: 220, w: 120, h: 250, label: 'Cliff door', verb: 'Go out' },
    ],
  },
  cliff: {
    id: 'cliff',
    name: 'The Cliff Path',
    hotspots: [
      { id: 'boat', x: 90, y: 420, w: 190, h: 50, label: 'Rowboat', verb: 'Look' },
      { id: 'gull', x: 300, y: 360, w: 120, h: 90, label: 'The gull', verb: 'Talk' },
      { id: 'towerDoor', x: 980, y: 200, w: 140, h: 270, label: 'Tower door', verb: 'Unlock' },
      { id: 'backDoor', x: 0, y: 220, w: 90, h: 250, label: 'Cottage door', verb: 'Go in' },
    ],
  },
  lamp: {
    id: 'lamp',
    name: 'The Lamp Room',
    hotspots: [
      { id: 'window', x: 100, y: 120, w: 200, h: 200, label: 'Window', verb: 'Look' },
      { id: 'greatLamp', x: 540, y: 110, w: 200, h: 360, label: 'The great lamp', verb: 'Use' },
      { id: 'trimmer', x: 850, y: 400, w: 150, h: 70, label: 'Wick trimmer', verb: 'Look' },
      { id: 'stairs', x: 1080, y: 370, w: 170, h: 100, label: 'Stairs down', verb: 'Go down' },
    ],
  },
};

// Which hotspot Wren walks to before acting, per scene (a foot position).
export const HOTSPOT_STAND_X = {
  cupboard: 260,
  mantel: 380,
  kettle: 610,
  bram: 700,
  logbook: 1010,
  door: 1080,
  boat: 200,
  gull: 400,
  towerDoor: 950,
  backDoor: 130,
  window: 230,
  greatLamp: 640,
  trimmer: 920,
  stairs: 1160,
};
