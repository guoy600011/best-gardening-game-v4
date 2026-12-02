// Meadowbrook Garden — render: the garden itself, drawn on canvas.
// One clear job: soil, beds, crops at every stage, the gardener, the pond.

import {
  BEDS,
  CANVAS_H,
  CANVAS_W,
  CROPS,
  GARDEN_X,
  GARDEN_Y,
  HUD_H,
  PLOT_GAP_X,
  PLOT_GAP_Y,
  PLOT_H,
  PLOT_W,
  PLOTS_PER_BED,
  BED_GAP_Y,
} from './config.js';
import { plotRect } from './input.js';
import { seasonOf } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, x, y, cropId, stage) {
  const crop = CROPS[cropId];
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#e8d9a8';
    for (const [dx, dy] of [[-14, 4], [0, -2], [14, 5]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    leaf(ctx, x - 4, y + 8, 22, -0.5, crop.leaf);
    leaf(ctx, x + 4, y + 8, 22, 0.5, crop.leaf);
    return;
  }
  if (stage === 2) {
    // Growing: a bush with a bud.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + 14);
    ctx.lineTo(x, y - 8);
    ctx.stroke();
    leaf(ctx, x - 8, y + 2, 26, -0.7, crop.leaf);
    leaf(ctx, x + 8, y + 2, 26, 0.7, crop.leaf);
    leaf(ctx, x, y - 4, 24, 0, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x, y - 14, 7, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Mature: the crop itself, recognisable at a glance.
  if (cropId === 'radish') {
    leaf(ctx, x - 6, y - 6, 26, -0.5, crop.leaf);
    leaf(ctx, x + 6, y - 6, 26, 0.5, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x, y + 10, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7f7f7';
    ctx.beginPath();
    ctx.arc(x - 5, y + 5, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'marigold') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.lineTo(x, y - 12);
    ctx.stroke();
    leaf(ctx, x - 10, y + 4, 22, -0.8, crop.leaf);
    leaf(ctx, x + 10, y + 4, 22, 0.8, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 14, y - 18 + Math.sin(a) * 14, 8, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a00';
    ctx.beginPath();
    ctx.arc(x, y - 18, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'moonmelon') {
    leaf(ctx, x - 12, y + 6, 28, -0.6, crop.leaf);
    leaf(ctx, x + 12, y + 6, 28, 0.6, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x - 8, y + 8, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 12, y + 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#bfe8df';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 8, y + 8, 8, 0.4, 2.2);
    ctx.stroke();
  } else {
    // Pumpkin: big ridged pumpkin.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a17';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * 0.4, y + 8, 10, 19, 0, -0.4, 0.4);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - 10);
    ctx.quadraticCurveTo(x + 6, y - 20, x + 12, y - 18);
    ctx.stroke();
  }
}

function drawPlot(ctx, game, index) {
  const plot = game.plots[index];
  const r = plotRect(index);
  // Soil, dark when soaked, pale when dry: moisture you can see at a glance.
  // 100 soaked, 50 still moist from yesterday, 1..49 drying out, 0 dry.
  const m = plot.moisture ?? 0;
  const soil = m >= 100 ? '#5d3d24' : m >= 50 ? '#6b4a2f' : m > 0 ? '#7a5638' : '#8a6242';
  const furrow = m >= 50 ? '#4e3319' : m > 0 ? '#6a4a2e' : '#7a5638';
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#5d3f27';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = furrow;
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const fy = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  if (m === 0 && plot.crop) {
    // Dry cracks on a thirsty plot.
    ctx.strokeStyle = '#a97e56';
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + 20);
    ctx.lineTo(r.x + 44, r.y + 34);
    ctx.lineTo(r.x + 38, r.y + 48);
    ctx.moveTo(r.x + 110, r.y + 70);
    ctx.lineTo(r.x + 96, r.y + 84);
    ctx.stroke();
  }
  if (m >= 50) {
    // Wet sheen: a couple of water droplets on soaked soil.
    ctx.fillStyle = '#7ec8f2';
    for (const [dx, dy] of [[18, 92], [34, 96]]) {
      ctx.beginPath();
      ctx.arc(r.x + dx, r.y + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.crop) {
    drawCrop(ctx, r.x + r.w / 2, r.y + r.h / 2 + 6, plot.crop, plot.stage);
    if (plot.stage >= 3) {
      // Mature glow so the player sees what is ready.
      ctx.strokeStyle = '#ffe27a';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (plot.weed) {
    ctx.strokeStyle = '#3f7a2e';
    ctx.lineWidth = 3;
    for (const [dx, h] of [[-20, 26], [0, 32], [20, 24]]) {
      ctx.beginPath();
      ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 12);
      ctx.quadraticCurveTo(r.x + r.w / 2 + dx - 6, r.y + r.h - 12 - h, r.x + r.w / 2 + dx + 2, r.y + r.h - 16 - h);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WEED!', r.x + r.w / 2, r.y + 18);
  }
  if (plot.crop && plot.moisture === 0 && plot.stage < 3) {
    // Thirsty marker: a small blue droplet, top-right of the plot.
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 16, r.y + 18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 16, r.y + 4);
    ctx.lineTo(r.x + r.w - 10, r.y + 16);
    ctx.lineTo(r.x + r.w - 22, r.y + 16);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawBackground(ctx, game) {
  const season = seasonOf(game);
  // Sky-tinted grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#8fc97a';
  ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H);
  // Mown stripes.
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) ctx.fillRect(0, HUD_H + i * 90, CANVAS_W, 90);
  }
  // Path from the pond to the beds, with stepping stones.
  ctx.fillStyle = '#d9b380';
  roundRect(ctx, 300, 610, 560, 44, 20);
  ctx.fill();
  ctx.fillStyle = '#c49a68';
  for (const sx of [360, 480, 600, 720, 820]) {
    ctx.beginPath();
    ctx.ellipse(sx, 632, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pond (bottom left of the garden).
  ctx.fillStyle = '#5fb3d9';
  roundRect(ctx, 268, 664, 180, 62, 30);
  ctx.fill();
  ctx.strokeStyle = '#3f8fb3';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#dff3fb';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POND — refill can', 358, 700);
  // Scarecrow at the garden's edge.
  const sx = 980;
  const sy = 150;
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 70);
  ctx.lineTo(sx, sy);
  ctx.moveTo(sx - 26, sy + 18);
  ctx.lineTo(sx + 26, sy + 18);
  ctx.stroke();
  ctx.fillStyle = '#e8762a';
  ctx.beginPath();
  ctx.arc(sx, sy - 8, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(sx - 18, sy - 14);
  ctx.lineTo(sx + 18, sy - 14);
  ctx.lineTo(sx + 12, sy - 24);
  ctx.lineTo(sx - 12, sy - 24);
  ctx.closePath();
  ctx.fill();
}

export function drawGarden(ctx, game) {
  for (let bed = 0; bed < BEDS; bed++) {
    const y = GARDEN_Y + bed * (PLOT_H + PLOT_GAP_Y + BED_GAP_Y);
    ctx.fillStyle = '#5d7a3a';
    roundRect(ctx, GARDEN_X - 12, y - 12, PLOT_W * PLOTS_PER_BED + PLOT_GAP_X * 3 + 24, PLOT_H + 24, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Bed ${bed + 1}`, GARDEN_X - 8, y - 18);
  }
  for (let i = 0; i < game.plots.length; i++) drawPlot(ctx, game, i);
}

export function drawGardener(ctx, game) {
  const g = game.gardener;
  const x = g.x;
  const y = g.y;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green apron.
  ctx.fillStyle = '#4c8a3f';
  roundRect(ctx, x - 13, y - 6, 26, 30, 8);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a93b';
  ctx.beginPath();
  ctx.arc(x, y - 24, 9, Math.PI, 0);
  ctx.fill();
  // Watering can in hand, tilted toward where the gardener faces.
  const dir = g.facing >= 0 ? 1 : -1;
  const cx = x + dir * 22;
  const cy = y + 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dir, 1);
  ctx.fillStyle = '#3f8fb3';
  roundRect(ctx, -12, -8, 24, 16, 5);
  ctx.fill();
  ctx.strokeStyle = '#2f6f8f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(22, -12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.quadraticCurveTo(-20, -10, -16, -16);
  ctx.stroke();
  ctx.restore();
  // Droplets while watering.
  for (const d of game.droplets) {
    ctx.fillStyle = '#7ec8f2';
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawFloaters(ctx, game) {
  ctx.textAlign = 'center';
  for (const f of game.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 60);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.age * 0.8);
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, game) {
  if (!game.banner) return;
  const b = game.banner;
  ctx.globalAlpha = Math.max(0, Math.min(1, 2 - b.age / 90));
  ctx.fillStyle = 'rgba(40, 60, 30, 0.85)';
  roundRect(ctx, 340, 300, 600, 110, 16);
  ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.text, 640, 348);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText(b.sub, 640, 384);
  ctx.globalAlpha = 1;
}
