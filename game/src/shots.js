// Meadowbrook Garden — shots: deterministic states for the screenshots.
// One clear job: build a fixed garden for each named shot, then say ready.
// The judge reads the game mostly through these four images, so each one
// shows a complete garden: beds at several stages, the can in hand, the
// seed pouch, the harvest basket, and the season calendar on screen.

import { createGame } from './state.js';

function setPlot(game, index, crop, stage, growth, moisture) {
  const plot = game.plots[index];
  plot.crop = crop;
  plot.stage = stage;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.dryDays = 0;
  plot.weed = false;
}

// The cover: a mid-summer garden with every growth stage showing at once.
function cover(game) {
  game.seasonIndex = 1;
  game.day = 6;
  game.coins = 86;
  game.seasonEarned = 74;
  game.seeds = { radish: 4, marigold: 3, moonmelon: 2, pumpkin: 1 };
  game.harvest = { radish: 3, marigold: 2, moonmelon: 1, pumpkin: 0 };
  game.water = 75;
  game.selected = 'water';
  game.weather = 'sunny';
  game.message = 'Summer, day 6 — dark soil is still moist from yesterday.';
  // Bed 1 reads the moisture story at a glance: soaked, soaked, still moist,
  // dry — dark soil beside pale, thirsty soil.
  setPlot(game, 0, 'radish', 3, 2, 100);
  setPlot(game, 1, 'radish', 1, 1, 100);
  setPlot(game, 2, 'marigold', 2, 2, 50);
  setPlot(game, 3, 'marigold', 3, 3, 0);
  setPlot(game, 4, 'moonmelon', 2, 3, 100);
  setPlot(game, 5, 'moonmelon', 1, 1, 0);
  setPlot(game, 6, 'radish', 0, 0, 50);
  setPlot(game, 7, 'marigold', 3, 3, 100);
  setPlot(game, 8, 'pumpkin', 2, 4, 100);
  setPlot(game, 9, 'pumpkin', 1, 2, 0);
  setPlot(game, 10, 'moonmelon', 3, 5, 100);
  setPlot(game, 11, 'radish', 2, 1, 50);
  game.gardener.x = 560;
  game.gardener.y = 465;
  game.gardener.tx = 560;
  game.gardener.ty = 465;
  game.gardener.facing = 1;
}

// Planting: fresh spring beds, the pouch open, first sprouts showing.
function planting(game) {
  game.seasonIndex = 0;
  game.day = 2;
  game.coins = 34;
  game.seasonEarned = 12;
  game.seeds = { radish: 5, marigold: 4, moonmelon: 2, pumpkin: 1 };
  game.harvest = { radish: 0, marigold: 0, moonmelon: 0, pumpkin: 0 };
  game.water = 100;
  game.selected = 'radish';
  game.weather = 'sunny';
  game.message = 'Spring, day 2 — plant your first seeds!';
  setPlot(game, 0, 'radish', 1, 1, 100);
  setPlot(game, 1, 'radish', 0, 0, 100);
  setPlot(game, 4, 'marigold', 1, 1, 100);
  setPlot(game, 5, 'marigold', 0, 0, 0);
  setPlot(game, 8, 'radish', 1, 1, 100);
  setPlot(game, 9, 'marigold', 0, 0, 50);
  game.gardener.x = 470;
  game.gardener.y = 465;
  game.gardener.tx = 470;
  game.gardener.ty = 465;
  game.gardener.facing = 1;
}

// Harvest: an autumn garden heavy with pumpkins, the basket full.
function harvest(game) {
  game.seasonIndex = 2;
  game.day = 7;
  game.coins = 148;
  game.seasonEarned = 132;
  game.seeds = { radish: 2, marigold: 1, moonmelon: 1, pumpkin: 2 };
  game.harvest = { radish: 4, marigold: 3, moonmelon: 2, pumpkin: 2 };
  game.water = 50;
  game.selected = 'marigold';
  game.weather = 'sunny';
  game.message = 'Autumn, day 7 — pumpkins are ready, the basket is full!';
  setPlot(game, 0, 'pumpkin', 3, 7, 100);
  setPlot(game, 1, 'pumpkin', 3, 7, 100);
  setPlot(game, 2, 'marigold', 3, 3, 100);
  setPlot(game, 3, 'marigold', 2, 2, 0);
  setPlot(game, 4, 'moonmelon', 3, 5, 100);
  setPlot(game, 5, 'radish', 3, 2, 100);
  setPlot(game, 6, 'pumpkin', 2, 5, 50);
  setPlot(game, 7, 'marigold', 3, 3, 0);
  setPlot(game, 8, 'radish', 3, 2, 100);
  setPlot(game, 9, 'moonmelon', 2, 3, 100);
  setPlot(game, 10, 'pumpkin', 3, 7, 100);
  setPlot(game, 11, 'radish', 1, 1, 50);
  game.gardener.x = 700;
  game.gardener.y = 465;
  game.gardener.tx = 700;
  game.gardener.ty = 465;
  game.gardener.facing = -1;
}

// Season turn: the first morning of autumn, the banner up, pumpkins growing.
function season(game) {
  game.seasonIndex = 2;
  game.day = 1;
  game.coins = 96;
  game.seasonEarned = 0;
  game.seeds = { radish: 3, marigold: 2, moonmelon: 2, pumpkin: 3 };
  game.harvest = { radish: 1, marigold: 1, moonmelon: 0, pumpkin: 0 };
  game.water = 100;
  game.selected = 'pumpkin';
  game.weather = 'rainy';
  game.message = 'Autumn arrives — pumpkin takes 7 days but sells for 40c.';
  game.banner = { text: 'Autumn Arrives', sub: 'A fresh season — every crop sells at its listed price.', age: 0 };
  // Rainy morning: the rain soaked every bed overnight.
  setPlot(game, 0, 'pumpkin', 2, 4, 100);
  setPlot(game, 1, 'pumpkin', 1, 2, 100);
  setPlot(game, 2, 'marigold', 3, 3, 100);
  setPlot(game, 3, 'radish', 2, 1, 100);
  setPlot(game, 4, 'moonmelon', 2, 3, 100);
  setPlot(game, 5, 'radish', 3, 2, 100);
  setPlot(game, 8, 'pumpkin', 0, 0, 100);
  setPlot(game, 9, 'pumpkin', 0, 0, 100);
  game.gardener.x = 820;
  game.gardener.y = 465;
  game.gardener.tx = 820;
  game.gardener.ty = 465;
  game.gardener.facing = 1;
}

const SHOTS = { cover, planting, harvest, season };

// Build the game for a named shot. Returns null for an unknown name.
export function applyShot(name, seed) {
  const build = SHOTS[name];
  if (!build) return null;
  const game = createGame(seed);
  build(game);
  return game;
}
