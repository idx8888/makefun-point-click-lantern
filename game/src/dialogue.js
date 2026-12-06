// dialogue.js — every word the keeper says, and what each hotspot does.
// One job: turn a click on a hotspot (in the current state) into the next
// line of story and the next step of the puzzle. The keeper remembers.

import { HOTSPOT_ORDER } from './config.js';

export function hotspotLabel(id, state) {
  if (id === 'chest') return state.chestOpen ? 'Open Sea-Chest' : 'Locked Sea-Chest';
  if (id === 'lantern') return state.lanternLit ? 'Burning Lantern' : 'Brass Lantern';
  return 'Storm Window';
}

export function inventoryDescription(item, state) {
  if (item === 'key') {
    return state.chestOpen
      ? 'The brass key, warm from my pocket. It has done its work.'
      : 'A brass key, green at the edges with salt. It must fit something in this room.';
  }
  return 'A squat can of lamp oil, half full. Enough for one long night.';
}

// The keeper's answer when a hotspot is used. Mutates the state.
export function useHotspot(id, state) {
  const say = (speaker, line, hint) => {
    state.speaker = speaker;
    state.line = line;
    state.hint = hint;
  };

  if (id === 'window') {
    if (!state.keySeen) {
      state.keySeen = true;
      say(
        'Elias',
        'Rain lashes the glass — and there, on the sill, something glints. My brass key! It must have slipped from the hook.',
        'The brass key lies on the window sill. Click the window again to take it.',
      );
    } else if (!state.keyTaken) {
      state.keyTaken = true;
      say(
        'Elias',
        'Got it. Cold as the sea, but it is mine. Now — the chest has been locked since my father’s day.',
        'Key added to your inventory. Try the sea-chest.',
      );
    } else if (!state.chestOpen) {
      say(
        'Elias',
        'The sea heaves black beyond the glass. If the light fails tonight, no ship makes the harbour.',
        'The chest is still locked. The key should open it.',
      );
    } else if (!state.lanternLit) {
      say(
        'Elias',
        'The storm is at its worst now. Whatever I do, I must do it before the wick drowns.',
        'Oil the lantern, then light it.',
      );
    } else {
      say(
        'Elias',
        'Through the rain I can see it now — our beam, sweeping the dark, answering the tower’s own.',
        'You lit the lantern. Press R to play again.',
      );
    }
    return;
  }

  if (id === 'chest') {
    if (!state.chestOpen) {
      if (!state.keyTaken) {
        say(
          'Elias',
          'Locked tight, and the padlock is older than I am. The key must be somewhere in this room.',
          'The chest is locked. Search the room for the key.',
        );
      } else {
        state.chestOpen = true;
        say(
          'Elias',
          'The key turns — stiff, then smooth. Inside, wrapped in oilcloth, my spare can of lamp oil.',
          'The chest is open. Click it again to take the oil can.',
        );
      }
    } else if (!state.oilTaken) {
      state.oilTaken = true;
      say(
        'Elias',
        'Half a can left. It will have to be enough. The lantern’s wick is dry as bone.',
        'Oil can added to your inventory. Pour it into the lantern.',
      );
    } else {
      say(
        'Elias',
        'Empty now but for old charts and a coil of rope. Everything I need is already in my hands.',
        'The lantern is waiting.',
      );
    }
    return;
  }

  // id === 'lantern'
  if (state.lanternLit) {
    say(
      'Elias',
      'Steady now, little flame. Burn till morning, and bring them home.',
      'You lit the lantern. Press R to play again.',
    );
    return;
  }
  if (!state.oilTaken) {
    say(
      'Elias',
      'The wick is dry as bone. A lantern without oil is just brass and glass.',
      'The lantern needs oil. Something in this room must hold a can.',
    );
    return;
  }
  if (!state.lanternOiled) {
    state.lanternOiled = true;
    say(
      'Elias',
      'There — the wick drinks it up. One strike of the match and she will burn.',
      'The lantern is oiled. Click it once more to light it.',
    );
    return;
  }
  state.lanternLit = true;
  state.won = true;
  say(
    'Elias',
    'There she burns. The light is lit — the ships will find their way home tonight.',
    'You lit the lantern. Press R to play again.',
  );
}

export function cycleFocus(state, direction) {
  const current = state.focusedHotspot ? HOTSPOT_ORDER.indexOf(state.focusedHotspot) : -1;
  const next = (current + direction + HOTSPOT_ORDER.length) % HOTSPOT_ORDER.length;
  state.focusedHotspot = HOTSPOT_ORDER[next];
  state.hoveredHotspot = null;
}
