// Panen Raya v3 — card catalogue. Four suits told apart by colour AND
// shape (rain drop, sun disc, seed sprout, stone diamond) plus the
// Golden Paddy wild. Deck: 4 suits x values 1-7 x 3 copies = 84, plus
// 4 wilds = 88 cards. Values stay 1-7 so a combo 3 still beats a
// lonely 7, which is the whole decision engine of the game.

export const SUITS = [
  { id: 'rain', name: 'RAIN', colour: '#1473c4', soft: '#e1f0fd',
    glyph: 'M50 6 C50 6 20 42 20 63 a30 26 0 0 0 60 0 C80 42 50 6 50 6Z' },
  { id: 'sun', name: 'SUN', colour: '#e07f06', soft: '#fff1dc',
    glyph: 'M50 24 a26 26 0 1 0 .1 0 M50 2v11M50 87v11M2 50h11M87 50h11M16 16l8 8M76 76l8 8M84 16l-8 8M24 76l-8 8' },
  { id: 'seed', name: 'SEED', colour: '#278a43', soft: '#e4f6e8',
    glyph: 'M50 94 V50 M50 50 C50 31 35 18 14 16 c0 23 15 36 36 34 M50 42 c0-19 15-32 36-34 0 23-15 36-36 34' },
  { id: 'stone', name: 'STONE', colour: '#7143c9', soft: '#efe9fd',
    glyph: 'M50 4 L90 50 L50 96 L10 50 Z M50 27 L72 50 L50 73 L28 50 Z' },
  { id: 'gold', name: 'GOLDEN', colour: '#b8860b', soft: '#fff6d8',
    glyph: 'M50 96 V34 M50 34 C42 22 42 10 50 2 c8 8 8 20 0 32 M50 46 C38 44 28 36 24 24 c13 0 22 8 26 22 M50 46 c12-2 22-10 26-22-13 0-22 8-26 22 M50 62 C38 60 28 52 24 40 c13 0 22 8 26 22 M50 62 c12-2 22-10 26-22-13 0-22 8-26 22' },
];

export const WILD_SUIT = 'gold';
export const DECK_SIZE = 88;

export function suitOf(card) {
  return SUITS.find((s) => s.id === card.suit) || SUITS[0];
}

export function makeCard(suit, value, copy = 1) {
  return { id: `${suit}-${value}-${copy}`, suit, value };
}

export function isWild(card) {
  return card.suit === WILD_SUIT;
}

// Small deterministic PRNG (LCG) so every seeded match replays exactly:
// campaign seeds, the Daily Terrace seed and puzzle deals all use it.
export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS.slice(0, 4)) {
    for (let value = 1; value <= 7; value += 1) {
      for (let copy = 1; copy <= 3; copy += 1) {
        deck.push(makeCard(suit.id, value, copy));
      }
    }
  }
  for (let copy = 1; copy <= 4; copy += 1) {
    deck.push(makeCard(WILD_SUIT, 3, copy));
  }
  return deck;
}

export function shuffledDeck(seed) {
  const deck = buildDeck();
  const next = seededRandom(seed);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The three terraces, top to bottom. Each has its own water tint so a
// glance at the table tells you which row is which.
export const ROWS = [
  { id: 'top', name: 'TOP TERRACE', short: 'TOP', tint: '#c9eda9' },
  { id: 'mid', name: 'MIDDLE TERRACE', short: 'MIDDLE', tint: '#93d97f' },
  { id: 'low', name: 'LOWER TERRACE', short: 'LOWER', tint: '#5fbc5d' },
];

// One tool per season each side (two with the Second Tool boon).
export const TOOLS = [
  { id: 'rainfall', name: 'RAINFALL', icon: '🌧', blurb: '+4 to one of your rows' },
  { id: 'scarecrow', name: 'SCARECROW', icon: '🎃', blurb: 'Block a rival row for a turn' },
  { id: 'sunburst', name: 'SUNBURST', icon: '☀️', blurb: 'Draw 2, plant an extra card' },
];

// Six draftable boons; campaign wins offer 1 of 3 you do not own yet.
export const BOONS = [
  { id: 'deep-basket', name: 'DEEP BASKET', icon: '🧺', blurb: 'Start each season with 6 cards' },
  { id: 'rich-soil', name: 'RICH SOIL', icon: '🪱', blurb: 'Every combo scores +2 more' },
  { id: 'second-tool', name: 'SECOND TOOL', icon: '🛠', blurb: 'Use 2 tools each season' },
  { id: 'golden-thumb', name: 'GOLDEN THUMB', icon: '👍', blurb: 'Your Golden Paddy wilds score 5' },
  { id: 'weather-wise', name: 'WEATHER-WISE', icon: '🧭', blurb: 'Season weather pays you double' },
  { id: 'early-rain', name: 'EARLY RAIN', icon: '💧', blurb: 'Middle terrace starts at +2' },
];

// Season weather: one suit is blessed each season (+1 per card of that
// suit in a row). Forecast for next season is always shown, so hand
// keeping across seasons is a real decision.
export const WEATHERS = [
  { id: 'monsoon', name: 'MONSOON', icon: '🌧', suit: 'rain',
    blurb: 'Rain cards +1 each' },
  { id: 'high-sun', name: 'HIGH SUN', icon: '☀️', suit: 'sun',
    blurb: 'Sun cards +1 each' },
  { id: 'sprouting', name: 'SPROUTING', icon: '🌱', suit: 'seed',
    blurb: 'Seed cards +1 each' },
  { id: 'dry-wind', name: 'DRY WIND', icon: '🌬', suit: 'stone',
    blurb: 'Stone cards +1 each' },
];

export function weatherForSeason(seed, season) {
  const idx = Math.abs(seed + season * 3) % WEATHERS.length;
  return WEATHERS[idx];
}

export function nextWeather(seed, season) {
  return weatherForSeason(seed, season + 1);
}

// Deck invariant helper for tests: 88 unique physical cards.
export function deckIsSound(deck) {
  return deck.length === DECK_SIZE
    && new Set(deck.map((c) => c.id)).size === DECK_SIZE;
}
