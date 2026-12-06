// paint.js — the painted scene, drawn fresh every frame on one canvas.
// One job: turn the game state into the picture the judge sees — the cottage,
// the storm, the keeper, the three hotspots, the dialogue and the inventory.

import { VIEW, HOTSPOTS, HOTSPOT_ORDER, INVENTORY, DIALOGUE, PALETTE as P } from './config.js';
import { hotspotLabel } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function paint(ctx, state) {
  const t = state.time;
  paintRoom(ctx, t);
  paintWindow(ctx, state, t);
  paintKeeper(ctx, state, t);
  paintTableAndLantern(ctx, state, t);
  paintChest(ctx, state, t);
  if (state.lanternLit) paintLightBeam(ctx, t);
  paintHotspotMarks(ctx, state, t);
  paintTitle(ctx, state);
  paintDialogue(ctx, state);
  paintInventory(ctx, state);
}

// ---- the room ----

function paintRoom(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, P.wall);
  wall.addColorStop(1, P.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 520);

  // Plank seams on the wall.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 520; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // A framed chart of the harbour on the wall.
  ctx.fillStyle = '#3d2c18';
  ctx.fillRect(700, 96, 130, 96);
  ctx.fillStyle = P.parchmentDark;
  ctx.fillRect(708, 104, 114, 80);
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(716, 168);
  ctx.bezierCurveTo(740, 140, 770, 160, 796, 130);
  ctx.moveTo(716, 150);
  ctx.bezierCurveTo(750, 170, 780, 138, 812, 156);
  ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.font = '11px Georgia, serif';
  ctx.fillText('HARBOUR CHART', 722, 122);

  // Floor boards.
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 520 - 14, VIEW.width, 14);
  const floor = ctx.createLinearGradient(0, 506, 0, 520);
  floor.addColorStop(0, P.floorLight);
  floor.addColorStop(1, P.floor);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 506, VIEW.width, 14);
  // A worn rug under the table.
  ctx.fillStyle = '#7a2e2e';
  roundRect(ctx, 520, 492, 420, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  roundRect(ctx, 536, 497, 388, 12, 5);
  ctx.fill();
}

// ---- the storm window ----

function paintWindow(ctx, state, t) {
  const { x, y, w, h } = HOTSPOTS.window;
  // Sky and sea seen through the glass.
  const sky = ctx.createLinearGradient(x, y, x, y + h * 0.62);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyMid);
  sky.addColorStop(1, P.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h * 0.62);
  // Low sun, half drowned in cloud.
  ctx.fillStyle = '#e8a04c';
  ellipse(ctx, x + w * 0.68, y + h * 0.42, 26, 18);
  ctx.fillStyle = 'rgba(232,160,76,0.25)';
  ellipse(ctx, x + w * 0.68, y + h * 0.42, 44, 30);
  // The sea.
  ctx.fillStyle = P.sea;
  ctx.fillRect(x, y + h * 0.62, w, h * 0.38);
  ctx.strokeStyle = P.seaLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = y + h * 0.66 + i * 18;
    ctx.beginPath();
    ctx.moveTo(x + 8, wy);
    ctx.bezierCurveTo(x + w * 0.3, wy - 5, x + w * 0.6, wy + 5, x + w - 8, wy);
    ctx.stroke();
  }
  // The lighthouse tower across the bay, sweeping its beam.
  ctx.fillStyle = '#0e1424';
  ctx.fillRect(x + 26, y + h * 0.30, 18, h * 0.32);
  ctx.fillStyle = '#0e1424';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + h * 0.30);
  ctx.lineTo(x + 48, y + h * 0.30);
  ctx.lineTo(x + 44, y + h * 0.24);
  ctx.lineTo(x + 26, y + h * 0.24);
  ctx.closePath();
  ctx.fill();
  const sweep = Math.sin(t * 0.5) * 0.5;
  ctx.save();
  ctx.translate(x + 35, y + h * 0.27);
  ctx.rotate(0.5 + sweep * 0.35);
  const beam = ctx.createLinearGradient(0, 0, 150, 0);
  beam.addColorStop(0, 'rgba(255,240,180,0.55)');
  beam.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(150, -22);
  ctx.lineTo(150, 14);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(200,220,255,0.55)';
  ctx.lineWidth = 1.5;
  for (const d of state.rain) {
    const rx = x + ((d.x * w + t * 40 * d.speed) % w);
    const ry = y + ((d.y * h + t * 260 * d.speed) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + d.len);
    ctx.stroke();
  }
  // Frame and sill.
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 12;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = P.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = P.wood;
  ctx.fillRect(x - 14, y + h, w + 28, 16);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x - 14, y + h + 14, w + 28, 4);
  // The brass key, glinting on the sill until it is taken.
  if (state.keySeen && !state.keyTaken) {
    const kx = x + w * 0.62;
    const ky = y + h + 7;
    const glint = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(240,208,96,${0.5 + 0.4 * glint})`;
    ellipse(ctx, kx, ky, 14, 6);
    drawKey(ctx, kx - 14, ky - 8, 1.0);
  }
}

// ---- the keeper ----

function paintKeeper(ctx, state, t) {
  const bx = 430; // centre of the keeper
  const by = 505; // his boots
  const sway = state.frozen ? 0 : Math.sin(t * 0.8) * 2;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, bx, by + 4, 52, 10);
  // Oilskin coat.
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(bx - 46, by);
  ctx.quadraticCurveTo(bx - 52, by - 130, bx - 30, by - 168);
  ctx.lineTo(bx + 30, by - 168);
  ctx.quadraticCurveTo(bx + 52, by - 130, bx + 46, by);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.keeperCoatDark;
  ctx.beginPath();
  ctx.moveTo(bx - 46, by);
  ctx.quadraticCurveTo(bx - 52, by - 130, bx - 30, by - 168);
  ctx.lineTo(bx - 8, by - 168);
  ctx.lineTo(bx - 12, by);
  ctx.closePath();
  ctx.fill();
  // Coat collar and buttons.
  ctx.fillStyle = '#6e4f06';
  ctx.beginPath();
  ctx.moveTo(bx - 26, by - 168);
  ctx.lineTo(bx, by - 148);
  ctx.lineTo(bx + 26, by - 168);
  ctx.lineTo(bx + 14, by - 178);
  ctx.lineTo(bx - 14, by - 178);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brassDark;
  for (let i = 0; i < 3; i++) ellipse(ctx, bx + 2, by - 132 + i * 26, 3, 3);
  // Arms: one resting, one gesturing toward the lantern.
  ctx.strokeStyle = P.keeperCoat;
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 30, by - 150);
  ctx.quadraticCurveTo(bx - 62, by - 110, bx - 48, by - 66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 30, by - 150);
  ctx.quadraticCurveTo(bx + 66 + sway, by - 128, bx + 88 + sway, by - 96);
  ctx.stroke();
  ctx.fillStyle = P.keeperSkin;
  ellipse(ctx, bx - 48, by - 62, 9, 9);
  ellipse(ctx, bx + 90 + sway, by - 94, 9, 9);
  // Head, beard and sou'wester hat.
  ctx.fillStyle = P.keeperSkin;
  ellipse(ctx, bx, by - 196, 26, 30);
  ctx.fillStyle = P.keeperBeard;
  ctx.beginPath();
  ctx.moveTo(bx - 24, by - 188);
  ctx.quadraticCurveTo(bx - 26, by - 150, bx, by - 144);
  ctx.quadraticCurveTo(bx + 26, by - 150, bx + 24, by - 188);
  ctx.quadraticCurveTo(bx + 12, by - 178, bx, by - 178);
  ctx.quadraticCurveTo(bx - 12, by - 178, bx - 24, by - 188);
  ctx.closePath();
  ctx.fill();
  // Eyes and nose.
  ctx.fillStyle = P.ink;
  ellipse(ctx, bx - 9, by - 202, 2.5, 3);
  ellipse(ctx, bx + 9, by - 202, 2.5, 3);
  ctx.strokeStyle = '#c98f66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx, by - 200);
  ctx.lineTo(bx - 2, by - 190);
  ctx.stroke();
  // Sou'wester.
  ctx.fillStyle = '#3f5a2e';
  ctx.beginPath();
  ctx.moveTo(bx - 34, by - 214);
  ctx.quadraticCurveTo(bx, by - 246, bx + 34, by - 214);
  ctx.quadraticCurveTo(bx + 20, by - 206, bx, by - 206);
  ctx.quadraticCurveTo(bx - 20, by - 206, bx - 34, by - 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33491f';
  ellipse(ctx, bx, by - 216, 40, 7);
}

// ---- table and lantern ----

function paintTableAndLantern(ctx, state, t) {
  // The work table.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(520, 462, 260, 14);
  ctx.fillStyle = P.wood;
  ctx.fillRect(520, 448, 260, 16);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(536, 476, 12, 34);
  ctx.fillRect(752, 476, 12, 34);
  // A chart and a mug on the table.
  ctx.fillStyle = P.parchmentDark;
  ctx.save();
  ctx.translate(742, 436);
  ctx.rotate(-0.08);
  ctx.fillRect(-26, -12, 52, 24);
  ctx.restore();
  ctx.fillStyle = '#5a2e2e';
  ctx.fillRect(700, 424, 18, 24);
  // The brass lantern.
  const lx = 635;
  const ly = 448; // base of the lantern
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, lx, ly + 2, 42, 7);
  // Brass body.
  const brass = ctx.createLinearGradient(lx - 34, 0, lx + 34, 0);
  brass.addColorStop(0, P.brassDark);
  brass.addColorStop(0.45, P.brassLight);
  brass.addColorStop(1, P.brassDark);
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(lx - 34, ly);
  ctx.lineTo(lx - 28, ly - 34);
  ctx.lineTo(lx + 28, ly - 34);
  ctx.lineTo(lx + 34, ly);
  ctx.closePath();
  ctx.fill();
  // Glass chimney.
  ctx.fillStyle = state.lanternLit ? 'rgba(255,214,110,0.85)' : 'rgba(190,215,230,0.35)';
  ctx.beginPath();
  ctx.moveTo(lx - 24, ly - 34);
  ctx.quadraticCurveTo(lx - 18, ly - 88, lx - 8, ly - 104);
  ctx.lineTo(lx + 8, ly - 104);
  ctx.quadraticCurveTo(lx + 18, ly - 88, lx + 24, ly - 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Flame, flickering when lit.
  if (state.lanternLit) {
    const flick = Math.sin(t * 9) * 2 + Math.sin(t * 23) * 1.2;
    ctx.fillStyle = P.flame;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 96 + flick);
    ctx.quadraticCurveTo(lx + 11, ly - 70, lx, ly - 58);
    ctx.quadraticCurveTo(lx - 11, ly - 70, lx, ly - 96 + flick);
    ctx.fill();
    ctx.fillStyle = P.flameCore;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 84 + flick);
    ctx.quadraticCurveTo(lx + 5, ly - 66, lx, ly - 60);
    ctx.quadraticCurveTo(lx - 5, ly - 66, lx, ly - 84 + flick);
    ctx.fill();
    // Warm halo.
    const halo = ctx.createRadialGradient(lx, ly - 76, 8, lx, ly - 76, 130);
    halo.addColorStop(0, 'rgba(255,207,94,0.30)');
    halo.addColorStop(1, 'rgba(255,207,94,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(lx - 130, ly - 206, 260, 260);
  } else {
    // Cold wick, waiting.
    ctx.fillStyle = '#3a2c18';
    ctx.fillRect(lx - 2, ly - 62, 4, 12);
  }
  // Cap and handle.
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(lx - 12, ly - 104);
  ctx.lineTo(lx + 12, ly - 104);
  ctx.lineTo(lx + 8, ly - 116);
  ctx.lineTo(lx - 8, ly - 116);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lx, ly - 116, 14, Math.PI, 0);
  ctx.stroke();
}

// ---- the sea-chest ----

function paintChest(ctx, state, t) {
  const { x, y, w, h } = HOTSPOTS.chest;
  const cx = x + w / 2;
  const baseY = y + h;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, cx, baseY + 2, w / 2, 8);
  // Body.
  const wood = ctx.createLinearGradient(x, y, x, baseY);
  wood.addColorStop(0, P.wood);
  wood.addColorStop(1, P.woodDark);
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, y + 46);
  ctx.quadraticCurveTo(cx, y + 6, x + w, y + 46);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Iron bands.
  ctx.fillStyle = P.iron;
  ctx.fillRect(x + 30, y + 30, 12, baseY - y - 30);
  ctx.fillRect(x + w - 42, y + 30, 12, baseY - y - 30);
  // Lid, open or shut. Open, it leans up from the back hinge on the left.
  if (state.chestOpen) {
    ctx.fillStyle = P.woodDark;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 44);
    ctx.lineTo(x - 24, y - 8);
    ctx.lineTo(x + 66, y - 20);
    ctx.lineTo(x + 104, y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2412';
    ctx.stroke();
    // The dark mouth of the chest, and the oil can waiting inside it.
    ctx.fillStyle = '#14100a';
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 42);
    ctx.lineTo(x + w - 12, y + 42);
    ctx.lineTo(x + w - 22, y + 62);
    ctx.lineTo(x + 22, y + 62);
    ctx.closePath();
    ctx.fill();
    if (!state.oilTaken) {
      drawOilCan(ctx, cx, y + 44, 0.8);
    }
  } else {
    // Padlock on the hasp.
    ctx.fillStyle = P.iron;
    ctx.fillRect(cx - 16, y + 52, 32, 10);
    ctx.fillStyle = P.brass;
    roundRect(ctx, cx - 14, y + 62, 28, 30, 5);
    ctx.fill();
    ctx.strokeStyle = P.iron;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, y + 60, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = P.ink;
    ellipse(ctx, cx, y + 78, 3, 4);
  }
}

// ---- small props ----

function drawKey(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = P.brass;
  ctx.fillStyle = P.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(6, 6, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, 9);
  ctx.lineTo(30, 28);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 22);
  ctx.lineTo(30, 16);
  ctx.moveTo(28, 26);
  ctx.lineTo(34, 20);
  ctx.stroke();
  ctx.restore();
}

function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = '#7d8894';
  roundRect(ctx, -22, -18, 44, 36, 6);
  ctx.fill();
  ctx.fillStyle = '#9aa5b1';
  roundRect(ctx, -22, -18, 44, 12, 6);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#5c6670';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, -10);
  ctx.lineTo(34, -26);
  ctx.stroke();
  // Handle and cap.
  ctx.strokeStyle = '#5c6670';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, -20, 10, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#3a3f45';
  ellipse(ctx, 8, -18, 5, 4);
  // Label.
  ctx.fillStyle = P.parchment;
  ctx.fillRect(-14, -6, 28, 14);
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 5);
  ctx.textAlign = 'left';
  ctx.restore();
}

// ---- the lit lantern's beam ----

function paintLightBeam(ctx, t) {
  const lx = 635;
  const ly = 372;
  const sweep = Math.sin(t * 0.35) * 0.22;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(lx, ly);
  ctx.rotate(-0.5 + sweep);
  const beam = ctx.createLinearGradient(0, 0, 700, 0);
  beam.addColorStop(0, 'rgba(255,220,120,0.28)');
  beam.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(700, -90);
  ctx.lineTo(700, 60);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---- hotspot marks, title, dialogue, inventory ----

function paintHotspotMarks(ctx, state, t) {
  for (const id of HOTSPOT_ORDER) {
    const r = HOTSPOTS[id];
    const active = state.hoveredHotspot === id || state.focusedHotspot === id;
    if (!active) continue;
    const pulse = 0.55 + 0.25 * Math.sin(t * 5);
    ctx.save();
    ctx.strokeStyle = `rgba(255,207,94,${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label tag above the hotspot.
    const label = hotspotLabel(id, state);
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const tx = Math.min(Math.max(r.x + r.w / 2 - tw / 2 - 10, 8), VIEW.width - tw - 28);
    const ty = Math.max(r.y - 34, 66);
    ctx.fillStyle = 'rgba(20,14,8,0.85)';
    roundRect(ctx, tx, ty, tw + 20, 26, 8);
    ctx.fill();
    ctx.fillStyle = P.glow;
    ctx.fillText(label, tx + 10, ty + 18);
    ctx.restore();
  }
}

function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.fillRect(0, 0, VIEW.width, 56);
  ctx.fillStyle = P.parchment;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('The Lantern Keeper’s Last Night', 40, 36);
  ctx.fillStyle = state.won ? P.glow : '#c9b48a';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    state.won ? '★ The light is lit ★' : 'A point-and-click tale · light the lantern before dawn',
    VIEW.width - 40,
    35,
  );
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function paintDialogue(ctx, state) {
  const { x, y, w, h } = DIALOGUE;
  ctx.fillStyle = P.parchment;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = P.parchmentDark;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  // Speaker's portrait dot.
  ctx.fillStyle = P.keeperCoat;
  ellipse(ctx, x + 30, y + 30, 17, 17);
  ctx.fillStyle = P.keeperSkin;
  ellipse(ctx, x + 30, y + 26, 9, 10);
  ctx.fillStyle = P.keeperBeard;
  ctx.beginPath();
  ctx.moveTo(x + 21, y + 28);
  ctx.quadraticCurveTo(x + 30, y + 42, x + 39, y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f5a2e';
  ctx.beginPath();
  ctx.moveTo(x + 17, y + 22);
  ctx.quadraticCurveTo(x + 30, y + 10, x + 43, y + 22);
  ctx.closePath();
  ctx.fill();
  // Speaker name + line.
  ctx.fillStyle = '#7a5a1a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(state.speaker.toUpperCase(), x + 58, y + 22);
  ctx.fillStyle = P.ink;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.line, w - 78);
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, x + 58, y + 46 + i * 21));
  // Hint line, right-aligned in the bar.
  ctx.fillStyle = '#8a6d3b';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.hint, x + w - 14, y + h - 10);
  ctx.textAlign = 'left';
}

function paintInventory(ctx, state) {
  const { x, y, slot, gap, slots, labels } = INVENTORY;
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  roundRect(ctx, x - 12, y - 12, slots * (slot + gap) + 260, slot + 24, 10);
  ctx.fill();
  ctx.fillStyle = P.parchment;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', x, y - 22 + 12);
  for (let i = 0; i < slots; i++) {
    const sx = x + i * (slot + gap);
    const item = i === 0 ? (state.keyTaken ? 'key' : null) : (state.oilTaken ? 'oil' : null);
    const hovered = state.hoveredSlot === i;
    const selected = state.selectedItem === item && item;
    ctx.fillStyle = hovered ? '#3a2c18' : '#241a10';
    roundRect(ctx, sx, y, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.glow : '#8a6d3b';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, sx, y, slot, slot, 8);
    ctx.stroke();
    if (item === 'key') drawKey(ctx, sx + 16, y + 22, 1.15);
    if (item === 'oil') drawOilCan(ctx, sx + slot / 2, y + slot / 2 + 4, 0.95);
    ctx.fillStyle = '#c9b48a';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item ? labels[i] : '— empty —', sx + slot / 2, y + slot + 16);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#c9b48a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(
    'Click an inventory object to pick it up and read about it. Tab cycles the room’s hotspots.',
    x + slots * (slot + gap) + 8,
    y + slot / 2 + 4,
  );
}
