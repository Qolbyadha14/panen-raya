// Panen Raya — pure rules core: state + move -> state, no DOM, no clock.
// A season is 6 planting turns each across 3 terrace rows. Row score is
// the card sum plus combo bonuses; win 2 of 3 rows to take the season,
// first to 3 harvests takes the match.
import { shuffledDeck } from './cards.js';
import { rivalSkill } from './rivals.js';

export const TURNS_PER_SEASON = 6;
export const ROW_CAPACITY = 3;
export const HARVESTS_TO_WIN = 3;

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

export function newMatch(seed, level = 0, boons = []) {
  return {
    seed, level, boons: [...boons],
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
  };
}

export function startSeason(state) {
  state.season += 1;
  state.deck = shuffledDeck(state.seed + state.season * 7919);
  state.you = emptySide();
  state.rival = emptySide();
  state.turnsLeft = { you: TURNS_PER_SEASON, rival: TURNS_PER_SEASON };
  const handSize = state.boons.includes('deep-basket') ? 6 : 5;
  for (let i = 0; i < handSize; i += 1) state.you.hand.push(state.deck.pop());
  for (let i = 0; i < 5; i += 1) state.rival.hand.push(state.deck.pop());
  state.turn = state.season % 2 === 1 ? 'you' : 'rival';
  state.screen = 'playing';
  state.seasonWinner = null;
  state.lastPlay = null;
  state.message = `Season ${state.season} — win 2 of 3 terraces.`;
  return state;
}

// Combo bonuses: the reason a 3 can beat a 7.
export function rowCombo(cards, richSoil = false) {
  if (cards.length < 2) return { bonus: 0, label: '' };
  const extra = richSoil ? 2 : 0;
  const suits = cards.map((c) => c.suit);
  const values = cards.map((c) => c.value).sort((a, b) => a - b);
  if (cards.length === 3 && suits[0] === suits[1] && suits[1] === suits[2]) {
    return { bonus: 7 + extra, label: 'IRRIGATION TRIO +7' };
  }
  if (cards.length === 3 && values[1] === values[0] + 1 && values[2] === values[1] + 1) {
    return { bonus: 6 + extra, label: 'STAIRCASE +6' };
  }
  if (cards.length === 3 && new Set(suits).size === 3) {
    return { bonus: 4 + extra, label: 'MIXED GARDEN +4' };
  }
  if (new Set(values).size < values.length) {
    return { bonus: 3 + extra, label: 'PAIR +3' };
  }
  if (cards.length === 2 && suits[0] === suits[1]) {
    return { bonus: 2 + extra, label: 'SAME SUIT +2' };
  }
  return { bonus: 0, label: '' };
}

export function rowScore(state, side, row) {
  const cards = state[side].rows[row];
  const sum = cards.reduce((a, c) => a + c.value, 0);
  const rich = side === 'you' && state.boons.includes('rich-soil');
  return sum + rowCombo(cards, rich).bonus + state[side].rowBonus[row];
}

export function rowsWon(state, side) {
  const other = side === 'you' ? 'rival' : 'you';
  let won = 0;
  for (let r = 0; r < 3; r += 1) {
    if (rowScore(state, side, r) > rowScore(state, other, r)) won += 1;
  }
  return won;
}

export function canPlant(state, side, row) {
  return state.screen === 'playing'
    && state[side].rows[row].length < ROW_CAPACITY
    && !state[side].blocked[row];
}

// Plant one hand card onto a row. Returns false on an illegal move.
export function plantCard(state, side, handIndex, row) {
  if (state.turn !== side || !canPlant(state, side, row)) return false;
  const card = state[side].hand[handIndex];
  if (!card) return false;
  state[side].hand.splice(handIndex, 1);
  state[side].rows[row].push(card);
  state[side].planted += 1;
  state.lastPlay = { side, row, cardId: card.id };
  endTurn(state, side);
  return true;
}

export function toolLimit(state, side) {
  return side === 'you' && state.boons.includes('second-tool') ? 2 : 1;
}

// One tool per season each (rainfall / scarecrow / sunburst).
// Sunburst keeps the turn so the extra card can be planted at once.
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
  state.lastPlay = { side, row, tool };
  if (tool !== 'sunburst') endTurn(state, side);
  return true;
}

function endTurn(state, side) {
  state.turnsLeft[side] -= 1;
  state[side].blocked = [false, false, false];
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
  else {
    const youTotal = [0, 1, 2].reduce((a, r) => a + rowScore(state, 'you', r), 0);
    const rivalTotal = [0, 1, 2].reduce((a, r) => a + rowScore(state, 'rival', r), 0);
    if (youTotal !== rivalTotal) winner = youTotal > rivalTotal ? 'you' : 'rival';
  }
  if (winner) state.harvests[winner] += 1;
  state.seasonWinner = winner;
  state.history.push({
    season: state.season,
    you: [0, 1, 2].map((r) => rowScore(state, 'you', r)),
    rival: [0, 1, 2].map((r) => rowScore(state, 'rival', r)),
    winner,
  });
  if (state.harvests.you >= HARVESTS_TO_WIN || state.harvests.rival >= HARVESTS_TO_WIN) {
    state.matchWinner = state.harvests.you >= HARVESTS_TO_WIN ? 'you' : 'rival';
    state.screen = 'matchEnd';
  } else {
    state.screen = 'seasonEnd';
  }
  return state;
}

// Score a hypothetical plant for the rival (and the greedy test bot).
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
  if (after > theirs && before <= theirs) value += 9; // flips the row
  if (after === theirs && before < theirs) value += 3;
  return value;
}

export { rivalSkill };
