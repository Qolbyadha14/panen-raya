// Panen Raya — staged screenshot scenes (?shot=cover|title|win|loss).
// Each is a real game state rendered by the same code as live play.
import { makeCard } from './cards.js';
import { newMatch, startSeason } from './rules.js';

function put(state, side, row, suit, value, copy = 1) {
  state[side].rows[row].push(makeCard(suit, value, copy));
}

function coverScene() {
  const s = newMatch(20261218, 4, ['rich-soil']);
  startSeason(s);
  s.season = 4;
  s.harvests = { you: 2, rival: 1 };
  s.you.rows = [[], [], []];
  s.rival.rows = [[], [], []];
  // Your terraces: irrigation trio up top, staircase in the middle.
  put(s, 'you', 0, 'rain', 5); put(s, 'you', 0, 'rain', 4, 2); put(s, 'you', 0, 'rain', 6);
  put(s, 'you', 1, 'seed', 3); put(s, 'you', 1, 'sun', 4); put(s, 'you', 1, 'stone', 5);
  put(s, 'you', 2, 'sun', 7); put(s, 'you', 2, 'seed', 2);
  // Rina's terraces: close everywhere, ahead on the lower row.
  put(s, 'rival', 0, 'sun', 7, 2); put(s, 'rival', 0, 'stone', 6); put(s, 'rival', 0, 'seed', 4, 2);
  put(s, 'rival', 1, 'rain', 6, 2); put(s, 'rival', 1, 'rain', 5, 2);
  put(s, 'rival', 2, 'stone', 7); put(s, 'rival', 2, 'sun', 5, 2); put(s, 'rival', 2, 'seed', 4);
  s.you.hand = [makeCard('seed', 7), makeCard('rain', 2, 2), makeCard('sun', 3, 2),
    makeCard('stone', 1), makeCard('seed', 6, 2)];
  s.rival.hand = [makeCard('rain', 7), makeCard('sun', 6), makeCard('stone', 2, 2)];
  s.turnsLeft = { you: 2, rival: 1 };
  s.turn = 'you';
  s.telegraph = { row: 1 };
  s.message = 'Rina telegraphs the MIDDLE terrace — one Rain card flips it. Block, rain, or concede?';
  s.screen = 'playing';
  return s;
}

function endScene(winner) {
  const s = coverScene();
  s.screen = 'matchEnd';
  s.matchWinner = winner;
  s.harvests = winner === 'you' ? { you: 3, rival: 1 } : { you: 1, rival: 3 };
  s.history = winner === 'you' ? [
    { season: 1, you: [18, 12, 9], rival: [15, 14, 11], winner: 'you' },
    { season: 2, you: [11, 16, 8], rival: [14, 13, 12], winner: 'rival' },
    { season: 3, you: [20, 15, 10], rival: [16, 15, 13], winner: 'you' },
    { season: 4, you: [24, 20, 9], rival: [21, 13, 20], winner: 'you' },
  ] : [
    { season: 1, you: [18, 12, 9], rival: [15, 14, 11], winner: 'you' },
    { season: 2, you: [11, 16, 8], rival: [14, 13, 12], winner: 'rival' },
    { season: 3, you: [13, 15, 10], rival: [16, 15, 13], winner: 'rival' },
    { season: 4, you: [24, 13, 9], rival: [21, 20, 20], winner: 'rival' },
  ];
  return s;
}

// The cover must promise a decision: two rows yours, one row hers,
// one telegraphed plant coming at the middle terrace.
export function coverIsTense(state) {
  return state.turn === 'you' && state.telegraph && state.telegraph.row === 1;
}

export function stageShot(name) {
  if (name === 'cover') return coverScene();
  if (name === 'win') return endScene('you');
  if (name === 'loss') return endScene('rival');
  const s = newMatch(20261218, 4, []);
  s.screen = 'title';
  return s;
}
