// Meadowbrook Garden — config: every number that defines the game.
// One clear job: the crops, the seasons, the prices and the layout constants.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Four crops, four different schedules. The choice between them is the game:
// fast cheap radish now, or slow valuable pumpkin that takes a week —
// every crop sells at its own listed price, no seasonal multiplier.
export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Radish',
    days: 2,
    seedCost: 3,
    sell: 7,
    leaf: '#3f9e4d',
    fruit: '#d94f5c',
    blurb: 'Quick and cheap. Ready in 2 days.',
  },
  marigold: {
    id: 'marigold',
    name: 'Marigold',
    days: 3,
    seedCost: 5,
    sell: 12,
    leaf: '#4c8a3f',
    fruit: '#f2a007',
    blurb: 'Cheerful flower. Ready in 3 days.',
  },
  moonmelon: {
    id: 'moonmelon',
    name: 'Moonmelon',
    days: 5,
    seedCost: 9,
    sell: 24,
    leaf: '#2e7d6b',
    fruit: '#2fa8a0',
    blurb: 'Slow and cool. Ready in 5 days.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    days: 7,
    seedCost: 14,
    sell: 40,
    leaf: '#5a7d2a',
    fruit: '#e8762a',
    blurb: 'The big one. Ready in 7 days.',
  },
};

export const CROP_ORDER = ['radish', 'marigold', 'moonmelon', 'pumpkin'];

// Four seasons, seven days each. Seasons are the calendar only: every crop
// sells at its own listed price in every season.
export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#bfe3c0', accent: '#7fb069' },
  { id: 'summer', name: 'Summer', sky: '#fde9a8', accent: '#e9a13b' },
  { id: 'autumn', name: 'Autumn', sky: '#f6c89f', accent: '#c96f2e' },
  { id: 'winter', name: 'Winter', sky: '#cdd9e8', accent: '#5b7fa6' },
];
export const DAYS_PER_SEASON = 7;
export const SEASON_GOAL = 100; // coins to earn in a season to beat the goal

export const CAN_FULL = 100; // watering can holds 100
export const WATER_PER_PLOT = 25; // one watering costs 25
// Soil moisture, 0..100: watering soaks a bed to 100, and a sunny day dries
// it by this much — so a soaked bed is still moist tomorrow, dry the day after.
export const MOISTURE_DECAY = 50;
export const START_COINS = 40;
export const START_SEEDS = { radish: 6, marigold: 2, moonmelon: 1, pumpkin: 0 };

// Garden geometry: 3 beds, 4 plots each, drawn in the middle of the screen.
export const BEDS = 3;
export const PLOTS_PER_BED = 4;
export const PLOT_W = 150;
export const PLOT_H = 110;
export const PLOT_GAP_X = 24;
export const PLOT_GAP_Y = 26;
export const GARDEN_X = 268;
export const GARDEN_Y = 150;
export const BED_GAP_Y = 34;

// Panels.
export const LEFT_PANEL = { x: 16, y: 84, w: 224, h: 640 };
export const RIGHT_PANEL = { x: 1040, y: 84, w: 224, h: 640 };
export const HUD_H = 68;

// Growth stages: 0 seed, 1 sprout, 2 growing, 3 mature.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ready'];
