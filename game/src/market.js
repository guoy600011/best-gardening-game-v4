// Meadowbrook Garden — market: seeds in, harvest out, coins in the middle.
// One clear job: buying seeds and selling the harvest, at flat listed prices.

import { CROPS, SEASONS } from './config.js';

// Every crop sells at its own listed price, in every season: the choice is
// the crop's own schedule and return, not a seasonal multiplier.
export function sellPrice(game, cropId) {
  return CROPS[cropId].sell;
}

export function buySeed(game, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (game.coins < cost) return `Not enough coins for ${CROPS[cropId].name} seeds.`;
  game.coins -= cost;
  game.seeds[cropId] = (game.seeds[cropId] ?? 0) + 1;
  return `Bought 1 ${CROPS[cropId].name} seed for ${cost} coins.`;
}

export function sellOne(game, cropId) {
  if ((game.harvest[cropId] ?? 0) <= 0) return null;
  const price = sellPrice(game, cropId);
  game.harvest[cropId] -= 1;
  game.coins += price;
  game.seasonEarned += price;
  game.totalEarned += price;
  return { crop: cropId, price, text: `Sold ${CROPS[cropId].name} for ${price} coins` };
}

// Sell the whole basket at once. Returns the total and a message.
export function sellAll(game) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(game.harvest)) {
    while ((game.harvest[id] ?? 0) > 0) {
      const sold = sellOne(game, id);
      if (!sold) break;
      total += sold.price;
      count += 1;
    }
  }
  if (count === 0) return 'The basket is empty — harvest something first!';
  return `Sold ${count} crops for ${total} coins!`;
}

export function basketValue(game) {
  let total = 0;
  for (const id of Object.keys(game.harvest)) {
    total += (game.harvest[id] ?? 0) * sellPrice(game, id);
  }
  return total;
}

export function seasonNames() {
  return SEASONS.map((s) => s.name);
}
