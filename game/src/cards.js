// Panen Raya — card data: four suits told apart by colour AND shape,
// values 1-7, a 56-card deck (two copies of every suit/value pair).
export const SUITS = [
  { id: 'rain', name: 'RAIN', colour: '#1d7fd1', soft: '#e3f2fd', glyph: 'M50 8 C50 8 22 44 22 64 a28 24 0 0 0 56 0 C78 44 50 8 50 8Z' },
  { id: 'sun', name: 'SUN', colour: '#e8890c', soft: '#fff3e0', glyph: 'M50 22 a28 28 0 1 0 .1 0 M50 2v12M50 86v12M2 50h12M86 50h12M16 16l9 9M75 75l9 9M84 16l-9 9M25 75l-9 9' },
  { id: 'seed', name: 'SEED', colour: '#2e9e4f', soft: '#e6f6ea', glyph: 'M50 92 V48 M50 48 C50 30 36 18 16 16 c0 22 14 34 34 32 M50 40 c0-18 14-30 34-32 0 22-14 34-34 32' },
  { id: 'stone', name: 'STONE', colour: '#7b4fd0', soft: '#f0eafd', glyph: 'M50 6 L88 50 L50 94 L12 50 Z M50 28 L70 50 L50 72 L30 50 Z' },
];

export function suitOf(card) {
  return SUITS.find((s) => s.id === card.suit);
}

export function makeCard(suit, value, copy) {
  return { id: `${suit}-${value}-${copy}`, suit, value };
}

// Deterministic shuffle from a seed, so a match replays exactly.
export function shuffledDeck(seed) {
  const deck = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= 7; value += 1) {
      deck.push(makeCard(suit.id, value, 1));
      deck.push(makeCard(suit.id, value, 2));
    }
  }
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The three terrace rows, top to bottom, each with its own mood colour.
export const ROWS = [
  { id: 'top', name: 'TOP TERRACE', tint: '#bfe8a8' },
  { id: 'mid', name: 'MIDDLE TERRACE', tint: '#8fd67e' },
  { id: 'low', name: 'LOWER TERRACE', tint: '#5cb85e' },
];

export const TOOLS = [
  { id: 'rainfall', name: 'RAINFALL', icon: '🌧', blurb: '+4 to one of your rows' },
  { id: 'scarecrow', name: 'SCARECROW', icon: '🎃', blurb: 'Block a rival row for a turn' },
  { id: 'sunburst', name: 'SUNBURST', icon: '☀️', blurb: 'Plant one extra card now' },
];

export const BOONS = [
  { id: 'deep-basket', name: 'DEEP BASKET', blurb: 'Start each season with 6 cards' },
  { id: 'rich-soil', name: 'RICH SOIL', blurb: 'Every combo scores +2 more' },
  { id: 'second-tool', name: 'SECOND TOOL', blurb: 'Use 2 tools each season' },
];
