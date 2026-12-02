// Meadowbrook Garden — main: the loop, the clicks, the days.
// One clear job: wire every module together and run the game.

import { CANVAS_H, CANVAS_W, CROP_ORDER, DAYS_PER_SEASON, LEFT_PANEL, SEASONS } from './config.js';
import { createGame, seasonOf } from './state.js';
import { advanceDay, clearWeed, harvestPlot, plantPlot, refillCan, waterPlot } from './garden.js';
import { buySeed, sellAll } from './market.js';
import { endDayRect, keyAction, moveVector, plotAt, plotRect, pointInRect, pondRect, sellAllRect } from './input.js';
import { drawBackground, drawBanner, drawFloaters, drawGarden, drawGardener } from './render.js';
import { drawBasket, drawHud, drawMessage, drawSeedPouch } from './hud.js';
import { playSound, unlockAudio } from './audio.js';
import { applyShot } from './shots.js';
import { mulberry32 } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const shotName = params.get('shot');

let game;
if (shotName) {
  game = applyShot(shotName, seed) ?? createGame(seed);
} else {
  game = createGame(seed);
}
game.rng = mulberry32(seed * 7919 + 13);

const keys = new Set();
let lastTime = 0;
let frames = 0;

function say(text) {
  game.message = text;
  game.messageAge = 0;
}

function floater(x, y, text, color) {
  game.floaters.push({ x, y, text, color: color || '#fff', age: 0 });
}

function splashAt(x, y) {
  for (let i = 0; i < 10; i++) {
    game.droplets.push({
      x: x + (Math.random() - 0.5) * 40,
      y,
      vx: (Math.random() - 0.5) * 60,
      vy: -40 - Math.random() * 60,
      age: 0,
    });
  }
}

function endDay() {
  const rainy = game.rng() < 0.25;
  const result = advanceDay(game, rainy);
  game.weather = rainy ? 'rainy' : 'sunny';
  game.day += 1;
  let seasonChanged = false;
  if (game.day > DAYS_PER_SEASON) {
    game.day = 1;
    game.seasonIndex += 1;
    game.seasonEarned = 0;
    if (game.seasonIndex >= SEASONS.length) {
      game.seasonIndex = 0;
      game.year += 1;
    }
    seasonChanged = true;
  }
  const season = seasonOf(game);
  if (seasonChanged) {
    game.banner = {
      text: `${season.name} Arrives`,
      sub: `A fresh season — every crop sells at its listed price.`,
      age: 0,
    };
    playSound(game, 'season');
  } else {
    playSound(game, 'day');
  }
  const bits = [`Day ${game.day} of ${DAYS_PER_SEASON} — ${season.name}`];
  bits.push(`${result.grown} crop${result.grown === 1 ? '' : 's'} grew`);
  if (result.weeded > 0) bits.push(`${result.weeded} weed${result.weeded === 1 ? '' : 's'} sprouted`);
  if (rainy) bits.push('rain watered everything');
  say(bits.join(' · ') + '.');
}

function clickPlot(index) {
  const plot = game.plots[index];
  const r = plotRect(index);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  game.gardener.tx = cx;
  game.gardener.ty = r.y + r.h + 44;
  if (plot.weed) {
    const msg = clearWeed(game, index);
    if (msg) say(msg);
    playSound(game, 'plant');
    return;
  }
  if (plot.crop && plot.stage >= 3) {
    const got = harvestPlot(game, index);
    if (got) {
      floater(cx, r.y, got.text, '#ffe27a');
      say(`${got.text} — into the basket!`);
      playSound(game, 'harvest');
    }
    return;
  }
  if (game.selected === 'water') {
    const msg = waterPlot(game, index);
    if (msg) {
      say(msg);
      if (msg.startsWith('Splish')) {
        splashAt(cx, r.y + 20);
        playSound(game, 'water');
      } else {
        playSound(game, 'error');
      }
    }
    return;
  }
  if (plot.crop) {
    say(plot.moisture > 0 ? 'Growing nicely — come back tomorrow.' : 'Thirsty! Take the can (Q) and water it.');
    return;
  }
  const msg = plantPlot(game, index);
  if (msg) {
    say(msg);
    if (msg.startsWith('Planted')) playSound(game, 'plant');
    else playSound(game, 'error');
  }
}

function seedRowRect(i) {
  return { x: LEFT_PANEL.x + 10, y: LEFT_PANEL.y + 52 + i * 70, w: LEFT_PANEL.w - 20, h: 62 };
}

function buyPillRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 66, y: r.y + 34, w: 62, h: 20 };
}

function handleClick(x, y) {
  unlockAudio();
  // Seed pouch rows: buy pill first, then select.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (pointInRect(x, y, buyPillRect(i))) {
      say(buySeed(game, CROP_ORDER[i]));
      playSound(game, 'coin');
      return;
    }
    if (pointInRect(x, y, seedRowRect(i))) {
      game.selected = CROP_ORDER[i];
      say(`Seed pouch: ${CROP_ORDER[i]}. Click an empty bed to plant.`);
      return;
    }
  }
  if (pointInRect(x, y, pondRect())) {
    say(refillCan(game));
    playSound(game, 'water');
    return;
  }
  if (pointInRect(x, y, sellAllRect())) {
    const msg = sellAll(game);
    say(msg);
    if (msg.startsWith('Sold')) {
      floater(1152, 560, msg, '#ffe27a');
      playSound(game, 'coin');
    } else {
      playSound(game, 'error');
    }
    return;
  }
  if (pointInRect(x, y, endDayRect())) {
    endDay();
    return;
  }
  const plot = plotAt(x, y);
  if (plot >= 0) {
    clickPlot(plot);
    return;
  }
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
  handleClick(x, y);
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  keys.add(e.key.toLowerCase());
  unlockAudio();
  const action = keyAction(game, e.key);
  if (!action) return;
  if (action.type === 'message') say(action.text);
  else if (action.type === 'endDay') endDay();
  else if (action.type === 'toggleMute') {
    game.muted = !game.muted;
    say(game.muted ? 'Sound off.' : 'Sound on.');
  } else if (action.type === 'buySelected') {
    if (game.selected === 'water') say('Pick a seed first (keys 1–4).');
    else say(buySeed(game, game.selected));
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});

function update(dt) {
  game.time += dt;
  game.messageAge += dt;
  // Gardener walks toward the target.
  const g = game.gardener;
  const dx = g.tx - g.x;
  const dy = g.ty - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    const speed = 260 * dt;
    g.x += (dx / dist) * Math.min(speed, dist);
    g.y += (dy / dist) * Math.min(speed, dist);
    if (Math.abs(dx) > 4) g.facing = dx > 0 ? 1 : -1;
  } else {
    // Idle drift back toward the beds.
    const mv = moveVector(keys);
    if (mv.dx !== 0 || mv.dy !== 0) {
      g.tx = Math.max(250, Math.min(1010, g.x + mv.dx * 260 * dt));
      g.ty = Math.max(140, Math.min(740, g.y + mv.dy * 260 * dt));
    }
  }
  // Arrow keys steer directly while held.
  const mv = moveVector(keys);
  if (mv.dx !== 0 || mv.dy !== 0) {
    g.x = Math.max(250, Math.min(1010, g.x + mv.dx * 260 * dt));
    g.y = Math.max(140, Math.min(740, g.y + mv.dy * 260 * dt));
    g.tx = g.x;
    g.ty = g.y;
    if (mv.dx !== 0) g.facing = mv.dx > 0 ? 1 : -1;
  }
  for (const f of game.floaters) f.age += 1;
  game.floaters = game.floaters.filter((f) => f.age < 60);
  for (const d of game.droplets) {
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vy += 300 * dt;
    d.age += 1;
  }
  game.droplets = game.droplets.filter((d) => d.age < 30);
  if (game.banner) {
    game.banner.age += 1;
    if (game.banner.age > 180) game.banner = null;
  }
}

function render() {
  drawBackground(ctx, game);
  drawGarden(ctx, game);
  drawGardener(ctx, game);
  drawSeedPouch(ctx, game);
  drawBasket(ctx, game);
  drawHud(ctx, game);
  drawFloaters(ctx, game);
  drawBanner(ctx, game);
  drawMessage(ctx, game);
  // State snapshot on the document for headless playtests (this build's
  // evaluate runs in an isolated world, so it reads the DOM, not window).
  document.documentElement.dataset.gstate = JSON.stringify({
    coins: game.coins,
    day: game.day,
    seasonIndex: game.seasonIndex,
    weather: game.weather,
    selected: game.selected,
    water: game.water,
    seeds: game.seeds,
    harvest: game.harvest,
    seasonEarned: game.seasonEarned,
    plots: game.plots.map((p) => ({ crop: p.crop, stage: p.stage, watered: p.moisture > 0, moisture: p.moisture, weed: p.weed })),
    message: game.message,
  });
}

function frame(t) {
  const dt = Math.min(0.05, (t - lastTime) / 1000 || 0.016);
  lastTime = t;
  update(dt);
  render();
  frames += 1;
  if (shotName && frames >= 2 && !window.__shotReady) {
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

// A hook for headless playtests: click, end the day, read the state.
window.__meadow = {
  game,
  click: (x, y) => handleClick(x, y),
  endDay,
  plotAt,
};

render();
requestAnimationFrame(frame);
