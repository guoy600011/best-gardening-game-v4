// Meadowbrook Garden — state: the game's single source of truth.
// One clear job: create a fresh game, and the day/season arithmetic around it.

import {
  BEDS,
  CROPS,
  CROP_ORDER,
  DAYS_PER_SEASON,
  PLOTS_PER_BED,
  SEASON_GOAL,
  SEASONS,
  START_COINS,
  START_SEEDS,
} from './config.js';

export function emptyPlot() {
  return { crop: null, stage: 0, moisture: 0, dryDays: 0, weed: false };
}

export function createGame(seed) {
  const plots = [];
  for (let i = 0; i < BEDS * PLOTS_PER_BED; i++) plots.push(emptyPlot());
  return {
    seed,
    coins: START_COINS,
    day: 1, // day inside the season, 1..7
    seasonIndex: 0, // 0 spring, 1 summer, 2 autumn, 3 winter
    year: 1,
    seasonEarned: 0, // coins earned this season (harvest sales)
    totalEarned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, marigold: 0, moonmelon: 0, pumpkin: 0 },
    water: 100, // watering can level, 0..100
    weather: 'sunny', // 'sunny' | 'rainy'
    plots,
    selected: 'radish', // selected seed, or 'water'
    gardener: { x: 640, y: 620, tx: 640, ty: 620, facing: 1 },
    message: 'Welcome to Meadowbrook! Plant a seed to begin.',
    messageAge: 0,
    banner: null, // { text, sub, age } — season change / day summary
    floaters: [], // { x, y, text, color, age } — "+7 coins" popups
    droplets: [], // watering splash particles
    over: false,
    won: false,
    paused: false,
    muted: false,
    // per-plot growth counters are in plot.stage; days are counted in plot.growth
    time: 0,
  };
}

export function seasonOf(game) {
  return SEASONS[game.seasonIndex];
}

export function seasonDayLabel(game) {
  return `Day ${game.day} of ${DAYS_PER_SEASON}`;
}

export function seasonGoalMet(game) {
  return game.seasonEarned >= SEASON_GOAL;
}

export function plantedCount(game) {
  return game.plots.filter((p) => p.crop).length;
}

export function matureCount(game) {
  return game.plots.filter((p) => p.crop && p.stage >= 3).length;
}

export function cropName(id) {
  return CROPS[id].name;
}

export function cropIds() {
  return CROP_ORDER;
}
