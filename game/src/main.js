// main.js — bootstrap and game loop. One job: own the canvas, the clock and
// the frame; everything the player sees is painted by paint.js.

import { VIEW } from './config.js';
import { freshState, applyShot } from './state.js';
import { paint } from './paint.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

let state = freshState();

// ?shot=1|2|3 stages a deterministic, reachable state for screenshots:
// 1 the opening, 2 the chest open with the oil inside, 3 the lantern lit.
const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 3) applyShot(state, shot);

attachInput(canvas, state, () => {
  state = freshState();
});

// A read-only handle for automated play-testing (used by the maker's own
// CDP test script); it changes nothing about the game.
window.__lanternKeeper = { getState: () => state };

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!state.frozen) state.time += dt;
  paint(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
