// Meadowbrook Garden — garden: what happens on a plot.
// One clear job: plant, water, grow, harvest, weed — the dirt-level rules.

import { CAN_FULL, CROPS, MOISTURE_DECAY, WATER_PER_PLOT } from './config.js';

// Plant the selected seed on an empty plot. Returns a message for the player.
// The soil keeps whatever moisture it had: seed planted in yesterday's wet
// soil grows tonight without another watering.
export function plantPlot(game, plotIndex) {
  const plot = game.plots[plotIndex];
  if (!plot || plot.crop) return null;
  if (plot.weed) return 'Clear the weed first!';
  const seed = game.selected;
  if (seed === 'water') return 'Pick a seed from your pouch first.';
  if ((game.seeds[seed] ?? 0) <= 0) return `No ${CROPS[seed].name} seeds left — buy more!`;
  game.seeds[seed] -= 1;
  plot.crop = seed;
  plot.stage = 0;
  plot.growth = 0;
  plot.dryDays = 0;
  game.plantedCount += 1;
  return plot.moisture > 0
    ? `Planted ${CROPS[seed].name}. The soil is still moist — no watering needed today.`
    : `Planted ${CROPS[seed].name}. Water it!`;
}

// Water a planted plot: soak its soil to full moisture. Returns a message,
// or null when nothing happened.
export function waterPlot(game, plotIndex) {
  const plot = game.plots[plotIndex];
  if (!plot || !plot.crop) return null;
  if (plot.moisture >= 100) return 'Already soaked — this soil is wet.';
  if (game.water < WATER_PER_PLOT) return 'The can is empty — refill at the pond!';
  game.water -= WATER_PER_PLOT;
  plot.moisture = 100;
  plot.dryDays = 0;
  return 'Splish! Watered.';
}

// Harvest a mature crop into the basket. Returns the coins text, or null.
export function harvestPlot(game, plotIndex) {
  const plot = game.plots[plotIndex];
  if (!plot || !plot.crop || plot.stage < 3) return null;
  const crop = plot.crop;
  game.harvest[crop] += 1;
  game.harvestedCount += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.dryDays = 0;
  return { crop, text: `+1 ${CROPS[crop].name}` };
}

// Pull a weed out of a plot.
export function clearWeed(game, plotIndex) {
  const plot = game.plots[plotIndex];
  if (!plot || !plot.weed) return null;
  plot.weed = false;
  plot.dryDays = 0;
  return 'Weed pulled. The soil breathes again.';
}

// Refill the watering can at the pond.
export function refillCan(game) {
  if (game.water >= CAN_FULL) return 'The can is already full.';
  game.water = CAN_FULL;
  return 'Can refilled at the pond.';
}

// One day passes: crops in moist soil grow one stage, dry ones stall and
// weeds spread. Moisture carries between days: rain soaks every bed to full,
// a sunny day dries each bed by MOISTURE_DECAY, so a bed watered today is
// still moist tomorrow and dry the day after.
export function advanceDay(game, rainy) {
  let grown = 0;
  let weeded = 0;
  for (const plot of game.plots) {
    // Fed by the moisture the bed holds as the day ends: a bed watered
    // yesterday is still moist today, so it grows without another watering.
    const fed = rainy || (plot.moisture ?? 0) > 0;
    plot.moisture = rainy ? 100 : Math.max(0, (plot.moisture ?? 0) - MOISTURE_DECAY);
    if (!plot.crop) continue;
    if (plot.weed) continue;
    if (fed) {
      plot.growth = (plot.growth ?? 0) + 1;
      const need = CROPS[plot.crop].days;
      // Mature exactly when the crop's days are done; before that, three
      // visible stages spread across the wait.
      plot.stage = plot.growth >= need ? 3 : Math.min(2, Math.floor((plot.growth / need) * 3));
      grown += 1;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.weed = true;
        weeded += 1;
      }
    }
  }
  game.water = CAN_FULL; // a new day, a full can
  return { grown, weeded, rainy };
}
