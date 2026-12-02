// Meadowbrook Garden — input: keyboard and mouse, nothing else.
// One clear job: turn keys and clicks into game actions.

import { CROP_ORDER, GARDEN_X, GARDEN_Y, PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_W, BEDS, PLOTS_PER_BED, BED_GAP_Y } from './config.js';

// Plot index under a canvas point, or -1 when the point is not on a plot.
export function plotAt(x, y) {
  for (let bed = 0; bed < BEDS; bed++) {
    for (let col = 0; col < PLOTS_PER_BED; col++) {
      const px = GARDEN_X + col * (PLOT_W + PLOT_GAP_X);
      const py = GARDEN_Y + bed * (PLOT_H + PLOT_GAP_Y + BED_GAP_Y);
      if (x >= px && x <= px + PLOT_W && y >= py && y <= py + PLOT_H) {
        return bed * PLOTS_PER_BED + col;
      }
    }
  }
  return -1;
}

// Plot rectangle by index (shared with the renderer).
export function plotRect(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const col = index % PLOTS_PER_BED;
  return {
    x: GARDEN_X + col * (PLOT_W + PLOT_GAP_X),
    y: GARDEN_Y + bed * (PLOT_H + PLOT_GAP_Y + BED_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function pondRect() {
  return { x: 268, y: 664, w: 180, h: 62 };
}

export function endDayRect() {
  return { x: 1056, y: 640, w: 192, h: 52 };
}

export function sellAllRect() {
  return { x: 1056, y: 580, w: 192, h: 52 };
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Key handling: returns an action object the main loop applies, or null.
// Arrows move the gardener (see moveVector); letter keys pick tools, so no
// key is both a walk key and a tool key.
export function keyAction(game, key) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '4') {
    const id = CROP_ORDER[Number(k) - 1];
    game.selected = id;
    return { type: 'message', text: `Seed pouch: ${id}. Click an empty bed to plant.` };
  }
  if (k === 'q') {
    game.selected = 'water';
    return { type: 'message', text: 'Watering can in hand. Click a thirsty bed.' };
  }
  if (k === 'b') return { type: 'buySelected' };
  if (k === ' ' || k === 'enter') return { type: 'endDay' };
  if (k === 'm') return { type: 'toggleMute' };
  return null;
}

// Arrow-key movement, as a direction vector.
export function moveVector(keys) {
  let dx = 0;
  let dy = 0;
  if (keys.has('arrowleft')) dx -= 1;
  if (keys.has('arrowright')) dx += 1;
  if (keys.has('arrowup')) dy -= 1;
  if (keys.has('arrowdown')) dy += 1;
  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
  }
  return { dx, dy };
}
