// Panen Raya v3 — rival farmer AI. Every trait bends the same greedy
// planting score a different readable way, and the rival telegraphs
// its target row before planting, so the player can counter it. The
// Queen plays the pure greedy line with almost no noise.
import { plantCard, plantValue, rowScore, useTool } from './rules.js';
import { isQueen, rivalAt, rivalSkill } from './rivals.js';

let noiseSeed = 987654321;
function noise(scale) {
  noiseSeed = (noiseSeed * 1664525 + 1013904223) >>> 0;
  return ((noiseSeed / 4294967296) - 0.5) * 2 * scale;
}

function traitBias(state, trait, handIndex, row) {
  const card = state.rival.hand[handIndex];
  const mine = rowScore(state, 'rival', row);
  const yours = rowScore(state, 'you', row);
  const turnsUsed = 6 - state.turnsLeft.rival;
  switch (trait) {
    case 'patient':
      return turnsUsed < 4 ? -card.value * 0.9 : card.value * 0.8;
    case 'greedy':
      return card.value * 1.1 + mine * 0.25;
    case 'weaver':
      return state.rival.rows[row].some((c) => c.suit === card.suit) ? 6 : 0;
    case 'blocker':
      return yours > mine && yours - mine <= 7 ? 8 : -mine * 0.1;
    case 'dancer':
      return -state.rival.rows[row].length * 3;
    case 'wall':
      return row === 1 ? 7 : -2;
    case 'mirror':
      return state.lastPlay && state.lastPlay.side === 'you'
        && state.lastPlay.row === row ? 8 : 0;
    case 'weather':
      return card.suit === state.weather.suit ? 7 : -1;
    case 'gambler': {
      const pairs = state.rival.rows[row]
        .some((c) => c.value === card.value);
      return pairs ? 9 : card.value >= 6 ? 2 : -3;
    }
    case 'hoarder':
      return turnsUsed < 5 ? -card.value * 0.7 : card.value * 1.2;
    case 'twin': {
      const yourSuits = state.you.rows[row].map((c) => c.suit);
      return yourSuits.includes(card.suit) ? 6 : 0;
    }
    case 'queen':
      return 0;
    default:
      return 0;
  }
}

// Pure greedy bot: the balance-sim player and the Queen's brain.
export function greedyPlant(state, side) {
  let best = null;
  for (let h = 0; h < state[side].hand.length; h += 1) {
    for (let row = 0; row < 3; row += 1) {
      const score = plantValue(state, side, h, row);
      if (score !== -Infinity && (!best || score > best.score)) {
        best = { handIndex: h, row, score };
      }
    }
  }
  return best;
}

// The rival's intended plant, shown to the player as a telegraph arrow
// on the target terrace before they commit their own card.
export function rivalIntent(state) {
  if (state.mode === 'puzzle') return null;
  const rival = rivalAt(state.level);
  const skill = rivalSkill(state.level);
  let best = null;
  for (let h = 0; h < state.rival.hand.length; h += 1) {
    for (let row = 0; row < 3; row += 1) {
      const base = plantValue(state, 'rival', h, row);
      if (base === -Infinity) continue;
      const score = base + traitBias(state, rival.trait, h, row)
        + (isQueen(state.level) ? 0 : noise(skill.noise));
      if (!best || score > best.score) best = { handIndex: h, row, score };
    }
  }
  return best;
}

export function rivalTurn(state) {
  if (state.turn !== 'rival' || state.screen !== 'playing') return false;
  const trait = rivalAt(state.level).trait;
  const toolTraits = ['dancer', 'queen', 'blocker', 'hoarder', 'weather'];
  if (state.rival.toolsUsed < 1 && state.turnsLeft.rival <= 2
    && toolTraits.includes(trait)) {
    for (let row = 0; row < 3; row += 1) {
      const gap = rowScore(state, 'you', row) - rowScore(state, 'rival', row);
      if (gap > 0 && gap <= 4) return useTool(state, 'rival', 'rainfall', row);
    }
  }
  const intent = rivalIntent(state);
  if (!intent) return useTool(state, 'rival', 'scarecrow', 0);
  return plantCard(state, 'rival', intent.handIndex, intent.row);
}
