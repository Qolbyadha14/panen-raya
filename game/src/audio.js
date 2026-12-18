// Panen Raya v3 — tiny WebAudio synth: bamboo plucks for planting, a
// rising arpeggio for combos, rain patter for tools, festival chime
// for the harvest. No audio files, nothing over the network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, start, length, type = 'triangle', gain = 0.12) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length);
  } catch { /* sound is decoration; never break the game for it */ }
}

function patter() {
  for (let i = 0; i < 7; i += 1) {
    tone(900 + i * 130, i * 0.045, 0.05, 'sine', 0.035);
  }
}

export function playPlant() { tone(392, 0, 0.16); tone(587, 0.05, 0.14); }
export function playCombo() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.24));
}
export function playTool() { patter(); tone(330, 0, 0.2, 'sine'); }
export function playHarvestWin() {
  [392, 523, 659, 784, 1047, 1319].forEach((f, i) =>
    tone(f, i * 0.11, 0.42, 'triangle', 0.14));
}
export function playHarvestLoss() {
  [330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.35, 'sine', 0.1));
}
export function playSelect() { tone(740, 0, 0.07, 'sine', 0.06); }
export function playPuzzleSolved() {
  [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.09, 0.3));
}
export function playDecider() {
  tone(880, 0, 0.18, 'sine', 0.1); tone(880, 0.22, 0.18, 'sine', 0.1);
}
