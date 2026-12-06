// input.js — mouse and keyboard play. One job: turn pointer and key events
// into hotspot uses, inventory picks and focus moves, nothing else.

import { VIEW, HOTSPOTS, HOTSPOT_ORDER, INVENTORY } from './config.js';
import { useHotspot, cycleFocus, inventoryDescription } from './dialogue.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function inside(point, r) {
  return point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h;
}

function hotspotAt(point) {
  for (const id of HOTSPOT_ORDER) {
    if (inside(point, HOTSPOTS[id])) return id;
  }
  return null;
}

function slotAt(point) {
  const { x, y, slot, gap, slots } = INVENTORY;
  for (let i = 0; i < slots; i++) {
    const sx = x + i * (slot + gap);
    if (point.x >= sx && point.x <= sx + slot && point.y >= y && point.y <= y + slot) return i;
  }
  return null;
}

function slotItem(index, state) {
  if (index === 0) return state.keyTaken ? 'key' : null;
  return state.oilTaken ? 'oil' : null;
}

export function attachInput(canvas, state, onRestart) {
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    state.hoveredHotspot = hotspotAt(point);
    state.hoveredSlot = slotAt(point);
    const over = state.hoveredHotspot !== null || state.hoveredSlot !== null;
    canvas.style.cursor = over ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoveredHotspot = null;
    state.hoveredSlot = null;
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const slot = slotAt(point);
    if (slot !== null) {
      const item = slotItem(slot, state);
      if (item) {
        state.selectedItem = state.selectedItem === item ? null : item;
        state.speaker = 'Elias';
        state.line = inventoryDescription(item, state);
        state.hint = 'Click the object again to put it down.';
      }
      return;
    }
    const hotspot = hotspotAt(point);
    if (hotspot) {
      state.focusedHotspot = hotspot;
      useHotspot(hotspot, state);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleFocus(state, event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (state.focusedHotspot) {
        event.preventDefault();
        useHotspot(state.focusedHotspot, state);
      }
    } else if (event.key === '1' || event.key === '2' || event.key === '3') {
      const id = HOTSPOT_ORDER[Number(event.key) - 1];
      state.focusedHotspot = id;
      useHotspot(id, state);
    } else if (event.key === 'r' || event.key === 'R') {
      if (state.won) onRestart();
    } else if (event.key === 'Escape') {
      state.focusedHotspot = null;
      state.selectedItem = null;
    }
  });
}
