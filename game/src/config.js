// config.js — the one place for every number the game tunes by.
// Canvas is a fixed 1280x720 stage; the page scales it to the window.
export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;

// The floor every scene's characters stand on, and the strip the UI owns.
// The floor sits just above the dialogue box, so Wren and Bram are never
// hidden behind it: characters stand fully inside the painted scene.
export const FLOOR_Y = 470;
export const DIALOGUE_TOP = 480;
export const INVENTORY_TOP = 624;
export const INVENTORY_HEIGHT = 88;

// Dawn: how long Wren has before the sun breaks over Gullrock.
export const DAWN_SECONDS = 240;
export const WALK_SPEED = 300;

// The three places the story happens in, in the order Wren reaches them.
export const SCENE_COTTAGE = 'cottage';
export const SCENE_CLIFF = 'cliff';
export const SCENE_LAMP = 'lamp';

// Palette: one art direction — deep indigo night, warm amber lamp-light.
export const PALETTE = {
  nightSky: '#141a33',
  nightSkyLow: '#232c52',
  seaDeep: '#0e2233',
  seaLight: '#1d4258',
  cliffRock: '#2b3247',
  cliffRockLight: '#3a435f',
  cottageWall: '#4a3a2e',
  cottageWallDark: '#38291f',
  woodFloor: '#6b4a2f',
  woodDark: '#4c3120',
  lampAmber: '#ffb347',
  lampGold: '#ffd27a',
  lampGlow: 'rgba(255, 179, 71, 0.35)',
  parchment: '#f2e3c2',
  ink: '#2c2118',
  uiPanel: 'rgba(16, 20, 38, 0.92)',
  uiEdge: '#8a6f4d',
};
