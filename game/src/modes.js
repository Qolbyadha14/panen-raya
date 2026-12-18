// Panen Raya v3 — the four modes. Campaign climbs 12 rival farmers.
// Daily Terrace deals one seeded match per calendar day, identical for
// everyone. Puzzle Rows are 12 hand-built flips: both sides have two
// cards planted per terrace, you complete rows with exactly 3 plants.
// Endless Harvest survives escalating seasons until the rival takes 3.
import { makeCard } from './cards.js';
import { newMatch, startSeason } from './rules.js';

export const MODE_CARDS = [
  { id: 'campaign', icon: '🏆', name: 'CAMPAIGN',
    blurb: '12 rival farmers, boon drafts, one Harvest Queen.' },
  { id: 'daily', icon: '📅', name: 'DAILY TERRACE',
    blurb: 'One seeded match a day. Same deal for everyone.' },
  { id: 'puzzle', icon: '🧩', name: 'PUZZLE ROWS',
    blurb: '12 set boards. Plant 3 cards, flip 2 terraces.' },
  { id: 'endless', icon: '♾️', name: 'ENDLESS HARVEST',
    blurb: 'Survive escalating seasons. How long is your streak?' },
];

// Daily seed: YYYYMMDD as a number, so 19 Dec 2026 deals seed 20261219
// for every player on Earth. Rival of the day rotates with the date.
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000
    + (date.getMonth() + 1) * 100 + date.getDate();
}

export function dailyLevel(seed) {
  return seed % 12;
}

export function startMode(mode, campaignLevel = 0, boons = []) {
  if (mode === 'daily') {
    const seed = dailySeed();
    const state = newMatch(seed, dailyLevel(seed), [], 'daily');
    startSeason(state);
    state.message = `📅 Daily Terrace ${seed} — same deal for everyone today.`;
    return state;
  }
  if (mode === 'endless') {
    const state = newMatch(777001, 4, [], 'endless');
    startSeason(state);
    state.message = '♾️ Endless Harvest — win seasons, climb, survive.';
    return state;
  }
  if (mode === 'puzzle') return startPuzzle(0);
  const state = newMatch(20261218 + campaignLevel * 104729,
    campaignLevel, boons, 'campaign');
  startSeason(state);
  return state;
}

// Each puzzle: rival rows and your rows (two cards planted each), a
// 6-card hand, weather in force, and a one-line hint. Every puzzle is
// verified solvable by brute force over all plantings in the test sim.
export const PUZZLES = [
  { name: 'First Flip', weather: 0, hint: 'Complete the trio, complete the staircase.',
    rival: [[['sun', 7], ['stone', 6]], [['rain', 6], ['rain', 5]], [['stone', 7], ['seed', 4]]],
    you: [[['rain', 4], ['rain', 3]], [['seed', 5], ['sun', 4]], [['sun', 6], ['stone', 5]]],
    hand: [['rain', 5], ['seed', 6], ['stone', 7], ['sun', 2], ['seed', 3], ['stone', 4]] },
  { name: 'Staircase Weather', weather: 1, hint: 'Sun pays double duty today.',
    rival: [[['seed', 6], ['stone', 6]], [['sun', 5], ['seed', 5]], [['rain', 7], ['rain', 4]]],
    you: [[['sun', 3], ['sun', 4]], [['seed', 3], ['stone', 4]], [['stone', 6], ['seed', 4]]],
    hand: [['sun', 6], ['seed', 5], ['stone', 7], ['rain', 2], ['sun', 2], ['seed', 7]] },
  { name: 'Golden Answer', weather: 2, hint: 'The wild is whatever you need.',
    rival: [[['rain', 7], ['sun', 6]], [['seed', 5], ['seed', 6]], [['stone', 6], ['rain', 5]]],
    you: [[['seed', 4], ['seed', 7]], [['rain', 4], ['rain', 6]], [['sun', 5], ['stone', 4]]],
    hand: [['gold', 3], ['seed', 6], ['sun', 7], ['stone', 3], ['rain', 3], ['sun', 4]] },
  { name: 'Triple Threat', weather: 3, hint: 'Three of a kind is a harvest.',
    rival: [[['sun', 7], ['seed', 7]], [['stone', 5], ['stone', 6]], [['rain', 6], ['sun', 5]]],
    you: [[['stone', 4], ['stone', 4]], [['seed', 4], ['rain', 4]], [['sun', 4], ['seed', 5]]],
    hand: [['stone', 4], ['rain', 4], ['sun', 7], ['seed', 2], ['rain', 7], ['sun', 3]] },
  { name: 'Mixed Garden', weather: 0, hint: 'Variety is a combo too.',
    rival: [[['stone', 7], ['stone', 5]], [['rain', 4], ['sun', 6]], [['seed', 6], ['seed', 5]]],
    you: [[['rain', 6], ['sun', 5]], [['seed', 4], ['stone', 6]], [['rain', 5], ['sun', 4]]],
    hand: [['seed', 6], ['rain', 7], ['stone', 7], ['stone', 2], ['rain', 2], ['seed', 7]] },
  { name: 'Concede One', weather: 1, hint: 'You only need two rows.',
    rival: [[['sun', 7], ['sun', 7], ['sun', 6]], [['rain', 5], ['stone', 5]], [['seed', 6], ['rain', 4]]],
    you: [[['seed', 3], ['stone', 3]], [['sun', 4], ['seed', 5]], [['stone', 5], ['rain', 5]]],
    hand: [['seed', 7], ['stone', 7], ['sun', 6], ['rain', 6], ['seed', 6], ['stone', 4]] },
  { name: 'Rain Ledger', weather: 0, hint: 'Count the monsoon bonus.',
    rival: [[['stone', 7], ['seed', 6]], [['sun', 6], ['stone', 5]], [['seed', 7], ['rain', 5]]],
    you: [[['rain', 5], ['rain', 4]], [['sun', 5], ['seed', 5]], [['rain', 6], ['stone', 4]]],
    hand: [['rain', 6], ['seed', 7], ['sun', 7], ['sun', 3], ['seed', 2], ['stone', 4]] },
  { name: 'Small Cards, Big Rows', weather: 2, hint: '1-2-3 is a staircase.',
    rival: [[['rain', 6], ['stone', 6]], [['sun', 7], ['seed', 4]], [['stone', 5], ['rain', 5]]],
    you: [[['seed', 1], ['seed', 2]], [['sun', 5], ['stone', 6]], [['rain', 6], ['seed', 5]]],
    hand: [['seed', 3], ['sun', 6], ['rain', 7], ['stone', 2], ['seed', 7], ['sun', 3]] },
  { name: 'The Wall', weather: 3, hint: 'Go around the middle.',
    rival: [[['seed', 6], ['rain', 5]], [['stone', 7], ['stone', 6], ['stone', 5]], [['sun', 6], ['seed', 5]]],
    you: [[['sun', 6], ['rain', 6]], [['seed', 4], ['sun', 4]], [['rain', 6], ['stone', 6]]],
    hand: [['seed', 7], ['rain', 7], ['stone', 3], ['sun', 2], ['rain', 3], ['seed', 5]] },
  { name: 'Pair Pressure', weather: 1, hint: 'A pair plus weather flips it.',
    rival: [[['rain', 7], ['seed', 6]], [['stone', 6], ['sun', 5]], [['seed', 5], ['rain', 6]]],
    you: [[['sun', 5], ['seed', 6]], [['stone', 6], ['rain', 5]], [['sun', 6], ['seed', 4]]],
    hand: [['sun', 5], ['stone', 7], ['seed', 7], ['rain', 2], ['seed', 3], ['sun', 4]] },
  { name: "Queen's Exam", weather: 0, hint: 'Every plant must flip or set up.',
    rival: [[['sun', 7], ['stone', 7]], [['rain', 6], ['seed', 6]], [['stone', 6], ['sun', 6]]],
    you: [[['rain', 7], ['rain', 5]], [['seed', 6], ['stone', 5]], [['sun', 5], ['seed', 5]]],
    hand: [['gold', 3], ['seed', 7], ['stone', 7], ['sun', 4], ['rain', 4], ['stone', 6]] },
  { name: 'Last Terrace', weather: 2, hint: 'The final flip is a trio.',
    rival: [[['stone', 7], ['rain', 6]], [['sun', 7], ['seed', 6]], [['seed', 5], ['seed', 6]]],
    you: [[['rain', 6], ['stone', 6]], [['sun', 6], ['seed', 5]], [['seed', 7], ['seed', 4]]],
    hand: [['seed', 3], ['rain', 7], ['stone', 7], ['sun', 5], ['seed', 6], ['rain', 4]] },
];

export const PUZZLE_COUNT = PUZZLES.length;

export function startPuzzle(index) {
  const puzzle = PUZZLES[index % PUZZLES.length];
  const state = newMatch(555000 + index, 4, [], 'puzzle');
  state.puzzleIndex = index;
  state.season = 1;
  state.screen = 'playing';
  state.turn = 'you';
  state.turnsLeft = { you: 3, rival: 0 };
  const weathers = ['monsoon', 'high-sun', 'sprouting', 'dry-wind'];
  const suits = ['rain', 'sun', 'seed', 'stone'];
  state.weather = {
    id: weathers[puzzle.weather], suit: suits[puzzle.weather],
    name: weathers[puzzle.weather].replace('-', ' ').toUpperCase(),
    icon: ['🌧', '☀️', '🌱', '🌬'][puzzle.weather],
    blurb: `${suits[puzzle.weather]} cards +1 each`,
  };
  state.forecast = state.weather;
  puzzle.rival.forEach((row, r) => {
    row.forEach(([suit, value], i) => {
      state.rival.rows[r].push(makeCard(suit, value, i + 1));
    });
  });
  puzzle.you.forEach((row, r) => {
    row.forEach(([suit, value], i) => {
      state.you.rows[r].push(makeCard(suit, value, i + 1));
    });
  });
  state.you.hand = puzzle.hand.map(([suit, value], i) =>
    makeCard(suit, value, (i % 3) + 1));
  state.rival.hand = [];
  state.deck = [];
  state.message = `🧩 Puzzle ${index + 1}/${PUZZLE_COUNT} — ${puzzle.name}. ${puzzle.hint}`;
  return state;
}

export function modeLabel(state) {
  const card = MODE_CARDS.find((m) => m.id === state.mode);
  return card ? `${card.icon} ${card.name}` : '🏆 CAMPAIGN';
}

// Puzzle rows start two cards deep on both sides; the third card is
// the decision. Exported for the brute-force solvability test.
export function puzzleRowCapacity(state, row) {
  return 3 - state.you.rows[row].length;
}
