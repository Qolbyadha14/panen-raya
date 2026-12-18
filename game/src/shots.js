// Panen Raya v3 — staged screenshot scenes (?shot=cover|title|win|loss).
// Each is a real game state rendered by the same code as live play.
// The cover is the decider: harvests 2-2 against the Harvest Queen,
// monsoon blessing Rain, her telegraph on the middle terrace, and a
// Golden Paddy wild in a six-card hand. One plant flips the match.
import { makeCard } from './cards.js';
import { newMatch, startSeason } from './rules.js';

function put(state, side, row, suit, value, copy = 1) {
  state[side].rows[row].push(makeCard(suit, value, copy));
}

function coverScene() {
  const s = newMatch(20261219, 11, ['deep-basket', 'rich-soil'], 'campaign');
  startSeason(s);
  s.season = 5;
  s.harvests = { you: 2, rival: 2 };
  s.weather = { id: 'monsoon', name: 'MONSOON', icon: '🌧', suit: 'rain',
    blurb: 'Rain cards +1 each' };
  s.forecast = { id: 'high-sun', name: 'HIGH SUN', icon: '☀️', suit: 'sun',
    blurb: 'Sun cards +1 each' };
  s.you.rows = [[], [], []];
  s.rival.rows = [[], [], []];
  s.you.rowBonus = [0, 0, 0];
  s.rival.rowBonus = [0, 0, 0];
  // Your terraces: irrigation trio up top (monsoon-fed), staircase mid.
  put(s, 'you', 0, 'rain', 5); put(s, 'you', 0, 'rain', 4, 2); put(s, 'you', 0, 'rain', 6);
  put(s, 'you', 1, 'seed', 3); put(s, 'you', 1, 'sun', 4); put(s, 'you', 1, 'stone', 5);
  put(s, 'you', 2, 'sun', 7); put(s, 'you', 2, 'seed', 2);
  // The Queen: close everywhere, ahead on the lower terrace.
  put(s, 'rival', 0, 'sun', 7, 2); put(s, 'rival', 0, 'stone', 6); put(s, 'rival', 0, 'seed', 4, 2);
  put(s, 'rival', 1, 'rain', 6, 2); put(s, 'rival', 1, 'rain', 5, 2);
  put(s, 'rival', 2, 'stone', 7); put(s, 'rival', 2, 'sun', 5, 2); put(s, 'rival', 2, 'seed', 4);
  s.you.hand = [makeCard('gold', 3), makeCard('seed', 7), makeCard('rain', 2, 2),
    makeCard('sun', 3, 2), makeCard('stone', 1), makeCard('seed', 6, 2)];
  s.rival.hand = [makeCard('rain', 7), makeCard('sun', 6), makeCard('stone', 2, 2)];
  s.turnsLeft = { you: 2, rival: 1 };
  s.turn = 'you';
  s.telegraph = { row: 1 };
  s.stats = { combos: 5, bestRow: 26, planted: 28, tools: 4 };
  s.message = 'The Queen telegraphs MIDDLE — one Rain card flips the match. Block, rain, or concede?';
  s.screen = 'playing';
  return s;
}

function endScene(winner) {
  const s = coverScene();
  s.screen = 'matchEnd';
  s.matchWinner = winner;
  s.harvests = winner === 'you' ? { you: 3, rival: 2 } : { you: 2, rival: 3 };
  s.history = [
    { season: 1, you: [18, 12, 9], rival: [15, 14, 11], winner: 'you', weather: 'MONSOON' },
    { season: 2, you: [11, 16, 8], rival: [14, 13, 12], winner: 'rival', weather: 'HIGH SUN' },
    { season: 3, you: [20, 15, 10], rival: [16, 15, 13], winner: 'you', weather: 'SPROUTING' },
    { season: 4, you: [13, 15, 10], rival: [16, 15, 13], winner: 'rival', weather: 'DRY WIND' },
    winner === 'you'
      ? { season: 5, you: [26, 20, 9], rival: [21, 13, 20], winner: 'you', weather: 'MONSOON' }
      : { season: 5, you: [26, 13, 9], rival: [21, 20, 20], winner: 'rival', weather: 'MONSOON' },
  ];
  return s;
}

// The cover must promise a decision: decider score, telegraph live,
// wild in hand, monsoon banner up.
export function coverIsTense(state) {
  return state.turn === 'you' && state.telegraph && state.telegraph.row === 1
    && state.harvests.you === 2 && state.harvests.rival === 2
    && state.you.hand.some((c) => c.suit === 'gold');
}

export const SHOT_NAMES = ['cover', 'title', 'win', 'loss'];

export function stageShot(name) {
  if (name === 'cover') return coverScene();
  if (name === 'win') return endScene('you');
  if (name === 'loss') return endScene('rival');
  const s = newMatch(20261219, 4, [], 'campaign');
  s.screen = 'title';
  return s;
}
