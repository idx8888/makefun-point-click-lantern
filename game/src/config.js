// config.js — tuning numbers and palette for The Lantern Keeper's Last Night.
// One job: every number the painter and the input code agree on lives here.

export const VIEW = { width: 1280, height: 720 };

// Hotspot rectangles in canvas space (x, y, width, height).
export const HOTSPOTS = {
  window: { x: 96, y: 96, w: 250, h: 300, label: 'Storm Window' },
  lantern: { x: 560, y: 300, w: 150, h: 190, label: 'Brass Lantern' },
  chest: { x: 880, y: 355, w: 260, h: 155, label: 'Locked Sea-Chest' },
};
export const HOTSPOT_ORDER = ['window', 'lantern', 'chest'];

// Inventory strip geometry (canvas space).
export const INVENTORY = {
  x: 40, y: 626, slot: 70, gap: 14, slots: 2,
  labels: ['Brass Key', 'Oil Can'],
};

// Dialogue bar geometry (canvas space).
export const DIALOGUE = { x: 40, y: 520, w: 1200, h: 84 };

// Palette: a dusk cottage — warm lamp-light against a cold storm sea.
export const PALETTE = {
  wall: '#6b4a2f',
  wallDark: '#54381f',
  floor: '#4a3220',
  floorLight: '#5d4128',
  skyTop: '#1c2340',
  skyMid: '#2e3a5e',
  skyLow: '#c96f3f',
  sea: '#16283e',
  seaLight: '#2c4a68',
  brass: '#c9a227',
  brassDark: '#8a6d1a',
  brassLight: '#f0d060',
  wood: '#7a5230',
  woodDark: '#5a3a20',
  iron: '#3a3f45',
  parchment: '#f2e3c2',
  parchmentDark: '#d9c49a',
  ink: '#2b2015',
  keeperCoat: '#b8860b',
  keeperCoatDark: '#8a6508',
  keeperSkin: '#e8b98a',
  keeperBeard: '#d8d2c4',
  flame: '#ffb52e',
  flameCore: '#fff3b0',
  glow: '#ffcf5e',
};
