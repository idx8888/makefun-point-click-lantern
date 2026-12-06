// state.js — the game's memory: what the keeper has done, what he carries,
// and what the room looks like right now. One job: hold progress, nothing else.

export function freshState() {
  return {
    // Puzzle chain, in story order.
    keySeen: false, // the brass key glinting on the window sill
    keyTaken: false, // the key is in the inventory
    chestOpen: false, // the sea-chest stands open
    oilTaken: false, // the oil can is in the inventory
    lanternOiled: false, // oil poured into the lantern
    lanternLit: false, // the lantern burns — the win state
    won: false,
    // What the player is doing right now.
    selectedItem: null, // 'key' | 'oil' | null — an inventory slot picked up
    focusedHotspot: null, // keyboard focus: 'window' | 'lantern' | 'chest' | null
    hoveredHotspot: null,
    hoveredSlot: null,
    // Dialogue the bar shows.
    speaker: 'Elias',
    line: 'The storm is coming in off the sea, and the light must burn tonight — or no ship finds the harbour.',
    hint: 'Click something in the room. Tab cycles the hotspots, Enter uses one.',
    // Animation clock (seconds). Frozen by ?shot= for screenshots.
    time: 0,
    frozen: false,
    // Rain streaks, seeded once so every run paints the same storm.
    rain: makeRain(),
  };
}

function makeRain() {
  // A small deterministic pseudo-random set of streaks; no Math.random at
  // paint time, so the scene is identical from run to run.
  let seed = 20261206;
  const next = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const drops = [];
  for (let i = 0; i < 90; i++) {
    drops.push({ x: next(), y: next(), len: 10 + next() * 18, speed: 0.5 + next() * 0.7 });
  }
  return drops;
}

// The three states the screenshots stage, each one reachable by playing.
export function applyShot(state, shot) {
  if (shot === 2) {
    // Mid-puzzle: the key is taken and the chest stands open, oil can inside.
    state.keySeen = true;
    state.keyTaken = true;
    state.chestOpen = true;
    state.speaker = 'Elias';
    state.line = 'The chest gives at last. Inside, wrapped in oilcloth — my spare can of lamp oil.';
    state.hint = 'Take the oil can, then oil the lantern.';
  } else if (shot === 3) {
    // Finale: the lantern burns, the beam sweeps the storm.
    state.keySeen = true;
    state.keyTaken = true;
    state.chestOpen = true;
    state.oilTaken = true;
    state.lanternOiled = true;
    state.lanternLit = true;
    state.won = true;
    state.speaker = 'Elias';
    state.line = 'There she burns. The light is lit — the ships will find their way home tonight.';
    state.hint = 'You lit the lantern. Press R to play again.';
  }
  // shot 1 (or anything else) is the opening state, exactly as freshState makes it,
  // with the lantern's hotspot marked so the cover shows a usable hotspot.
  if (shot === 1) state.focusedHotspot = 'lantern';
  if (shot) {
    state.frozen = true;
    state.time = 4.2; // a fixed moment, so the flame and rain never differ
  }
}
