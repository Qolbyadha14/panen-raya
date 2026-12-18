// Panen Raya — the eight rival farmers of the harvest ladder.
// Each trait is printed on the table and bends how the rival plants,
// so every opponent can be read and countered.
export const RIVALS = [
  { name: 'BU SARI', title: 'the Patient Planter', trait: 'patient', face: '👵', hue: '#2e9e4f',
    tell: 'Saves her biggest cards for the last two turns.' },
  { name: 'PAK BIMO', title: 'the Greedy Giant', trait: 'greedy', face: '🧔', hue: '#e8890c',
    tell: 'Always slams his highest card onto his strongest row.' },
  { name: 'DEWI', title: 'the Combo Weaver', trait: 'weaver', face: '👩🏽', hue: '#1d7fd1',
    tell: 'Chases trios and staircases above raw numbers.' },
  { name: 'PAK JOKO', title: 'the Row Blocker', trait: 'blocker', face: '👨🏽', hue: '#7b4fd0',
    tell: 'Plants wherever you are about to win a row.' },
  { name: 'RINA', title: 'the Rain Dancer', trait: 'dancer', face: '💃', hue: '#d6336c',
    tell: 'Spreads evenly, then rains on the closest row.' },
  { name: 'PAK DARTO', title: 'the Stone Wall', trait: 'wall', face: '🧓', hue: '#5f6b7a',
    tell: 'Fortifies one row and dares you to waste cards on it.' },
  { name: 'MAYA', title: 'the Mirror', trait: 'mirror', face: '🪞', hue: '#0ca678',
    tell: 'Copies the row you just played, one step stronger.' },
  { name: 'GRANDMA LASTRI', title: 'Harvest Queen', trait: 'queen', face: '👑', hue: '#c2255c',
    tell: 'Reads every row. No wasted card, ever.' },
];

export function rivalAt(level) {
  return RIVALS[Math.min(level, RIVALS.length - 1)];
}

// Higher ladder rungs plant with less noise and a small soil bonus,
// so the campaign tightens without ever cheating a card into the hand.
export function rivalSkill(level) {
  return { noise: Math.max(0.6, 5.2 - level * 0.62), soil: level >= 6 ? 1 : 0 };
}
