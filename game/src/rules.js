// Panen Raya v3 — pure rules core: state + move -> state, no DOM, no
// clock, no network. A season is 6 planting turns each across 3 terrace
// rows. Row score = card values + combo bonus + weather blessing +
// tool bonus. Win 2 of 3 rows to take the season; first to 3 harvests
// takes the match. Four modes share this core: campaign ladder, the
// seeded Daily Terrace, 12 Puzzle Rows and Endless Harvest.
import { isWild, shuffledDeck, weatherForSeason, nextWeather } from './cards.js';
import { rivalSkill } from './rivals.js';

export const TURNS_PER_SEASON = 6;
export const ROW_CAPACITY = 3;
export const HARVESTS_TO_WIN = 3;
export const MODES = ['campaign', 'daily', 'puzzle', 'endless'];

function emptySide() {
  return {
    hand: [],
    rows: [[], [], []],
    rowBonus: [0, 0, 0],
    blocked: [false, false, false],
    toolsUsed: 0,
    planted: 0,
  };
}

export function newMatch(seed, level = 0, boons = [], mode = 'campaign') {
  return {
    seed, level, mode, boons: [...boons],
    screen: 'title',
    season: 0,
    turn: 'you',
    turnsLeft: { you: TURNS_PER_SEASON, rival: TURNS_PER_SEASON },
    deck: [],
    you: emptySide(),
    rival: emptySide(),
    harvests: { you: 0, rival: 0 },
    history: [],
    lastPlay: null,
    telegraph: null,
    message: '',
    matchWinner: null,
    seasonWinner: null,
    weather: weatherForSeason(seed, 1),
    forecast: nextWeather(seed, 1),
    puzzleIndex: 0,
    puzzleResult: null,
    endlessStreak: 0,
    endlessBest: 0,
    stats: { combos: 0, bestRow: 0, planted: 0, tools: 0 },
  };
}

export function startSeason(state) {
  state.season += 1;
  state.weather = weatherForSeason(state.seed, state.season);
  state.forecast = nextWeather(state.seed, state.season);
  state.deck = shuffledDeck(state.seed + state.season * 7919);
  state.you = emptySide();
  state.rival = emptySide();
  if (state.boons.includes('early-rain')) state.you.rowBonus[1] += 2;
  const skill = rivalSkill(state.level);
  if (skill.soil) state.rival.rowBonus[1] += skill.soil;
  state.turnsLeft = { you: TURNS_PER_SEASON, rival: TURNS_PER_SEASON };
  const handSize = state.boons.includes('deep-basket') ? 6 : 5;
  for (let i = 0; i < handSize; i += 1) state.you.hand.push(state.deck.pop());
  for (let i = 0; i < 5; i += 1) state.rival.hand.push(state.deck.pop());
  state.turn = state.season % 2 === 1 ? 'you' : 'rival';
  state.screen = 'playing';
  state.seasonWinner = null;
  state.lastPlay = null;
  state.message = `Season ${state.season} — ${state.weather.icon} ${state.weather.name}: `
    + `${state.weather.blurb}. Win 2 of 3 terraces.`;
  return state;
}

// Six combos. A Golden Paddy wild counts as any suit, so combo search
// tries every suit assignment for wilds and keeps the best bonus.
export function rowCombo(cards, richSoil = false) {
  if (cards.length < 2) return { bonus: 0, label: '' };
  const extra = richSoil ? 2 : 0;
  const values = cards.map((c) => c.value).sort((a, b) => a - b);
  const fixedSuits = cards.filter((c) => !isWild(c)).map((c) => c.suit);
  const wildCount = cards.length - fixedSuits.length;
  const allSameSuit = new Set(fixedSuits).size <= 1;
  const distinctSuits = new Set(fixedSuits).size + wildCount;

  if (cards.length === 3 && values[0] === values[2]) {
    return { bonus: 8 + extra, label: `TRIPLE HARVEST +${8 + extra}` };
  }
  if (cards.length === 3 && allSameSuit) {
    return { bonus: 7 + extra, label: `IRRIGATION TRIO +${7 + extra}` };
  }
  if (cards.length === 3 && values[1] === values[0] + 1
    && values[2] === values[1] + 1) {
    return { bonus: 6 + extra, label: `STAIRCASE +${6 + extra}` };
  }
  if (cards.length === 3 && distinctSuits >= 3) {
    return { bonus: 4 + extra, label: `MIXED GARDEN +${4 + extra}` };
  }
  if (new Set(values).size < values.length) {
    return { bonus: 3 + extra, label: `PAIR +${3 + extra}` };
  }
  if (cards.length === 2 && allSameSuit) {
    return { bonus: 2 + extra, label: `SAME SUIT +${2 + extra}` };
  }
  return { bonus: 0, label: '' };
}

export function cardPoints(state, side, card) {
  if (isWild(card) && side === 'you' && state.boons.includes('golden-thumb')) {
    return 5;
  }
  return card.value;
}

export function weatherBonus(state, side, row) {
  const per = side === 'you' && state.boons.includes('weather-wise') ? 2 : 1;
  return state[side].rows[row]
    .filter((c) => c.suit === state.weather.suit).length * per;
}

export function rowScore(state, side, row) {
  const cards = state[side].rows[row];
  const sum = cards.reduce((a, c) => a + cardPoints(state, side, c), 0);
  const rich = side === 'you' && state.boons.includes('rich-soil');
  return sum + rowCombo(cards, rich).bonus
    + weatherBonus(state, side, row) + state[side].rowBonus[row];
}

export function rowsWon(state, side) {
  const other = side === 'you' ? 'rival' : 'you';
  let won = 0;
  for (let r = 0; r < 3; r += 1) {
    if (rowScore(state, side, r) > rowScore(state, other, r)) won += 1;
  }
  return won;
}

export function totalScore(state, side) {
  return [0, 1, 2].reduce((a, r) => a + rowScore(state, side, r), 0);
}

export function canPlant(state, side, row) {
  return state.screen === 'playing'
    && state[side].rows[row].length < ROW_CAPACITY
    && !state[side].blocked[row];
}

export function plantCard(state, side, handIndex, row) {
  if (state.turn !== side || !canPlant(state, side, row)) return false;
  const card = state[side].hand[handIndex];
  if (!card) return false;
  const comboBefore = rowCombo(state[side].rows[row]).bonus;
  state[side].hand.splice(handIndex, 1);
  state[side].rows[row].push(card);
  state[side].planted += 1;
  state.lastPlay = { side, row, cardId: card.id };
  if (side === 'you') {
    state.stats.planted += 1;
    if (rowCombo(state.you.rows[row]).bonus > comboBefore) {
      state.stats.combos += 1;
    }
    state.stats.bestRow = Math.max(state.stats.bestRow, rowScore(state, 'you', row));
  }
  endTurn(state, side);
  return true;
}

export function toolLimit(state, side) {
  return side === 'you' && state.boons.includes('second-tool') ? 2 : 1;
}

// Rainfall / scarecrow spend the turn; sunburst draws 2 and keeps the
// turn so the extra plant happens right now.
export function useTool(state, side, tool, row) {
  if (state.turn !== side || state.screen !== 'playing') return false;
  if (state[side].toolsUsed >= toolLimit(state, side)) return false;
  const other = side === 'you' ? 'rival' : 'you';
  if (tool === 'rainfall') state[side].rowBonus[row] += 4;
  else if (tool === 'scarecrow') state[other].blocked[row] = true;
  else if (tool === 'sunburst') {
    if (state.deck.length) state[side].hand.push(state.deck.pop());
    if (state.deck.length) state[side].hand.push(state.deck.pop());
  } else return false;
  state[side].toolsUsed += 1;
  if (side === 'you') state.stats.tools += 1;
  state.lastPlay = { side, row, tool };
  if (tool !== 'sunburst') endTurn(state, side);
  return true;
}

function endTurn(state, side) {
  state.turnsLeft[side] -= 1;
  state[side].blocked = [false, false, false];
  if (state.mode === 'puzzle') {
    if (state.turnsLeft.you <= 0) finishPuzzle(state);
    return;
  }
  if (state.turnsLeft.you <= 0 && state.turnsLeft.rival <= 0) {
    finishSeason(state);
    return;
  }
  const other = side === 'you' ? 'rival' : 'you';
  state.turn = state.turnsLeft[other] > 0 ? other : side;
  if (state.deck.length && state[state.turn].hand.length < 7) {
    state[state.turn].hand.push(state.deck.pop());
  }
}

export function finishSeason(state) {
  const youRows = rowsWon(state, 'you');
  const rivalRows = rowsWon(state, 'rival');
  let winner = null;
  if (youRows !== rivalRows) winner = youRows > rivalRows ? 'you' : 'rival';
  else if (totalScore(state, 'you') !== totalScore(state, 'rival')) {
    winner = totalScore(state, 'you') > totalScore(state, 'rival') ? 'you' : 'rival';
  }
  if (winner) state.harvests[winner] += 1;
  state.seasonWinner = winner;
  state.history.push({
    season: state.season,
    you: [0, 1, 2].map((r) => rowScore(state, 'you', r)),
    rival: [0, 1, 2].map((r) => rowScore(state, 'rival', r)),
    winner,
    weather: state.weather.name,
  });
  if (state.mode === 'endless') {
    if (winner === 'you') {
      state.endlessStreak += 1;
      state.endlessBest = Math.max(state.endlessBest, state.endlessStreak);
      state.level = Math.min(11, 4 + state.endlessStreak);
      state.screen = 'seasonEnd';
    } else if (state.harvests.rival >= HARVESTS_TO_WIN) {
      state.matchWinner = 'rival';
      state.screen = 'matchEnd';
    } else {
      state.screen = 'seasonEnd';
    }
    return state;
  }
  if (state.harvests.you >= HARVESTS_TO_WIN
    || state.harvests.rival >= HARVESTS_TO_WIN) {
    state.matchWinner = state.harvests.you >= HARVESTS_TO_WIN ? 'you' : 'rival';
    state.screen = 'matchEnd';
  } else {
    state.screen = 'seasonEnd';
  }
  return state;
}

// Puzzle Rows: rival rows are already planted; you get exactly 3
// plants (plus your tool) to flip at least 2 terraces.
export function finishPuzzle(state) {
  const won = rowsWon(state, 'you');
  state.puzzleResult = { rowsWon: won, solved: won >= 2 };
  state.screen = 'puzzleEnd';
  return state;
}

// Hypothetical-plant value: shared by rival AI and the balance bot.
// Flipping a row is worth far more than raw points.
export function plantValue(state, side, handIndex, row) {
  const card = state[side].hand[handIndex];
  if (!card || !canPlant(state, side, row)) return -Infinity;
  const before = rowScore(state, side, row);
  state[side].rows[row].push(card);
  const after = rowScore(state, side, row);
  state[side].rows[row].pop();
  const other = side === 'you' ? 'rival' : 'you';
  const theirs = rowScore(state, other, row);
  let value = (after - before) * 2;
  if (after > theirs && before <= theirs) value += 9;
  if (after === theirs && before < theirs) value += 3;
  if (before > theirs && after > theirs) value -= 2; // already safe
  return value;
}

// Zone invariant for tests: every physical card lives in exactly one
// zone (deck, a hand, or a terrace row) at all times.
export function countCardsInPlay(state) {
  let total = state.deck.length;
  for (const side of ['you', 'rival']) {
    total += state[side].hand.length;
    for (const row of state[side].rows) total += row.length;
  }
  return total;
}

export { rivalSkill };
