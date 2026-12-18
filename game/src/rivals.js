// Panen Raya v3 — twelve rival farmers up the harvest ladder. Every
// trait is printed on the table and bends how that farmer plants, so
// each opponent can be read, predicted and countered. The telegraph
// shows where they will plant next; the trait tells you why.

export const RIVALS = [
  { name: 'BU SARI', title: 'the Patient Planter', trait: 'patient',
    face: '👵', hue: '#278a43',
    tell: 'Saves her biggest cards for the last two turns.' },
  { name: 'PAK BIMO', title: 'the Greedy Giant', trait: 'greedy',
    face: '🧔', hue: '#e07f06',
    tell: 'Always slams his highest card on his strongest row.' },
  { name: 'DEWI', title: 'the Combo Weaver', trait: 'weaver',
    face: '👩🏽', hue: '#1473c4',
    tell: 'Chases trios and staircases above raw numbers.' },
  { name: 'PAK JOKO', title: 'the Row Blocker', trait: 'blocker',
    face: '👨🏽', hue: '#7143c9',
    tell: 'Plants wherever you are about to win a row.' },
  { name: 'RINA', title: 'the Rain Dancer', trait: 'dancer',
    face: '💃', hue: '#d6336c',
    tell: 'Spreads evenly, then rains on the closest row.' },
  { name: 'PAK DARTO', title: 'the Stone Wall', trait: 'wall',
    face: '🧓', hue: '#5f6b7a',
    tell: 'Fortifies the middle terrace and dares you to waste cards.' },
  { name: 'MAYA', title: 'the Mirror', trait: 'mirror',
    face: '🪞', hue: '#0ca678',
    tell: 'Copies the row you just played, one step stronger.' },
  { name: 'BAYU', title: 'the Weather Reader', trait: 'weather',
    face: '🧭', hue: '#1971c2',
    tell: 'Plants the blessed suit every single turn.' },
  { name: 'SINTA', title: 'the Gambler', trait: 'gambler',
    face: '🎲', hue: '#e8590c',
    tell: 'Pairs and triples or nothing — she loves the swing.' },
  { name: 'PAK KARTO', title: 'the Hoarder', trait: 'hoarder',
    face: '🧺', hue: '#a61e4d',
    tell: 'Never spends a tool early. The last turn is his.' },
  { name: 'LILIS', title: 'the Twin Sister', trait: 'twin',
    face: '👭', hue: '#6741d9',
    tell: 'Mirrors your suit, then beats it by one.' },
  { name: 'GRANDMA LASTRI', title: 'Harvest Queen', trait: 'queen',
    face: '👑', hue: '#c2255c',
    tell: 'Reads every row, every combo, every cloud. No wasted card.' },
];

export const LADDER_SIZE = RIVALS.length;

export function rivalAt(level) {
  const idx = Math.max(0, Math.min(level, RIVALS.length - 1));
  return RIVALS[idx];
}

// Ladder pressure: higher farmers plant with less noise, and the top
// four rows of the ladder get +1 soil on their middle terrace, so the
// campaign tightens without ever cheating a card into a hand.
export function rivalSkill(level) {
  return {
    noise: Math.max(0.4, 5.6 - level * 0.48),
    soil: level >= 8 ? 1 : 0,
  };
}

// Endless Harvest keeps climbing past the Queen: skill keeps tightening
// and soil keeps rising every four seasons survived.
export function isQueen(level) {
  return level >= RIVALS.length - 1;
}

export function endlessSkill(seasonsSurvived) {
  return {
    noise: Math.max(0.2, 2.2 - seasonsSurvived * 0.18),
    soil: Math.floor(seasonsSurvived / 4),
  };
}
