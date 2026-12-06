// Emberwick Light — shared constants.
// Canvas size, palette, hotspot geometry, dialogue lines and item definitions.
// Everything the other modules need lives here so the scene stays consistent.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The inventory strip is always visible along the bottom of the screen.
export const INVENTORY_Y = 648;
export const INVENTORY_H = 72;

// The dialogue box sits just above the inventory strip.
export const DIALOGUE_X = 340;
export const DIALOGUE_Y = 552;
export const DIALOGUE_W = 600;
export const DIALOGUE_H = 88;

// How long Mara has before dawn breaks, in seconds of real play time.
export const DAWN_SECONDS = 300;

export const COLORS = {
  wallTop: '#2e3a5c',
  wallBottom: '#4a3a52',
  floor: '#5a3d2b',
  floorDark: '#46301f',
  wood: '#6b4a2f',
  woodDark: '#54371f',
  woodLight: '#8a6238',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  brassLight: '#e8c95a',
  lampGlow: '#ffb347',
  lampFlame: '#ffd27a',
  seaDusk: '#274b63',
  seaDawn: '#e8956b',
  skyDuskTop: '#1c2547',
  skyDuskBottom: '#e07840',
  skyDawnTop: '#ffd9a0',
  skyDawnBottom: '#ff9e7d',
  paper: '#f2e6c9',
  paperEdge: '#d9c69a',
  ink: '#2b2118',
  maraDress: '#7a2e3a',
  maraShawl: '#d8c9a3',
  maraHair: '#3a2a1a',
  maraSkin: '#e8c39a',
  catGrey: '#8a8f98',
  catDark: '#5c6068',
  catPink: '#d98a8a',
  rugRed: '#8a3b2e',
  rugGold: '#c9a227',
};

// Hotspots are rectangles in canvas coordinates. Each one has a display name
// that appears as a tooltip when the mouse hovers over it.
export const HOTSPOTS = {
  lamp: { x: 752, y: 120, w: 160, h: 320, name: 'Brass Tower Lamp' },
  logbook: { x: 372, y: 436, w: 170, h: 84, name: "Keeper's Logbook" },
  fusebox: { x: 1076, y: 168, w: 116, h: 160, name: 'Rusted Fuse Box' },
  shelf: { x: 330, y: 128, w: 200, h: 72, name: 'High Shelf' },
  fish: { x: 556, y: 466, w: 76, h: 40, name: 'Dried Fish' },
  pip: { x: 168, y: 524, w: 150, h: 100, name: 'Pip the Cat' },
};

// Everything Mara says, keyed by the moment that triggers it. Dialogue is
// shown in the box above the inventory strip, one line at a time.
export const DIALOGUE = {
  lampExamine: 'One more night, old friend — then they switch you off.',
  lampNoOil: 'The lamp is dry as bone. It needs oil before it will catch.',
  lampOiled: 'Oiled and ready. Now I need a light for her.',
  lampLit: 'There she burns! Emberwick Light lives again.',
  logbook: "The logbook reads: 'Fuse box behind the chart. Oil the lamp. Matches on the high shelf — Pip can reach them, if he likes you.'",
  logbookAgain: 'Same entries, same handwriting. Mine, from a hundred quiet nights.',
  fuseLocked: 'Rusted shut. The brass key should turn it, if it still fits.',
  fuseWrongItem: 'That will not open the fuse box.',
  fuseOpen: 'Power hums back through the cottage. The lamp can burn now.',
  keyUse: 'The key turns with a rusty clunk. The fuse box swings open.',
  oilUse: 'You pour the oil in, slow and steady, the way the old keeper taught you.',
  shelfHigh: 'Matches, on the high shelf. Too high for me to reach.',
  shelfPip: 'Pip, love — fetch the matches for me, and I will owe you a fish.',
  pipMeow: 'Pip blinks slowly. He is deciding whether you are worth helping.',
  pipFed: 'Pip purrs, tail high. Friends now. He pads off toward the shelf...',
  pipFetch: 'Pip drops the matches at your feet, very pleased with himself.',
  fishTake: 'A dried fish, saved for Pip’s supper. Or his bribe.',
  fishGive: 'Pip takes the fish daintily, then looks at you with new respect.',
  needLogbook: 'Best read the logbook first. The old keeper left notes.',
  needFuse: 'The lamp has no power yet. The fuse box first.',
  needOil: 'The lamp is dry. Oil her before you strike a match.',
  matchesGot: 'Matches in hand. One strike, and the night is ours.',
  win: 'The light is lit. Dawn breaks over Emberwick.',
  lose: 'Dawn came, and the lamp stayed dark. The ships had no light to follow.',
};

// Items the player can carry. The game starts with the brass key and the
// oil can; the fish and the matches are found during play.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key' },
  oil: { id: 'oil', name: 'Oil Can' },
  matches: { id: 'matches', name: 'Matches' },
  fish: { id: 'fish', name: 'Dried Fish' },
};

export const START_INVENTORY = ['key', 'oil'];
