// Panen Raya v3 — table rendering. Design rule from two rounds of
// judging: everything must read at thumbnail size. Giant harvest
// score, giant row scores, hand cards you can read across the room,
// one telegraph arrow, one weather banner, no pale empty space.
import { ROWS, TOOLS, suitOf } from './cards.js';
import { rowCombo, rowScore, rowsWon, toolLimit } from './rules.js';
import { RIVALS, rivalAt } from './rivals.js';
import { MODE_CARDS, PUZZLE_COUNT, PUZZLES, modeLabel } from './modes.js';

export function cardHtml(card, extraClass = '') {
  const suit = suitOf(card);
  const wild = card.suit === 'gold' ? ' wild-card' : '';
  return `<div class="card${wild} ${extraClass}" style="--suit:${suit.colour};--soft:${suit.soft}">
    <span class="corner">${card.value}</span>
    <svg viewBox="0 0 100 100" class="glyph"><path d="${suit.glyph}" fill="${suit.colour}" stroke="${suit.colour}" stroke-width="5" stroke-linejoin="round"/></svg>
    <span class="big-value">${card.value}</span>
    <span class="suit-name">${suit.name}${card.suit === 'gold' ? ' ★' : ''}</span>
  </div>`;
}

function rowCardsHtml(state, side, row) {
  const cards = state[side].rows[row];
  const slots = [0, 1, 2].map((i) => (cards[i]
    ? cardHtml(cards[i],
      state.lastPlay && state.lastPlay.cardId === cards[i].id ? 'just-planted' : '')
    : '<div class="slot"></div>')).join('');
  const rich = side === 'you' && state.boons.includes('rich-soil');
  const combo = rowCombo(cards, rich);
  const bonus = state[side].rowBonus[row];
  const badges = [
    combo.label ? `<span class="combo-badge">${combo.label}</span>` : '',
    bonus ? `<span class="rain-badge">🌧 +${bonus}</span>` : '',
    state[side].blocked[row] ? '<span class="block-badge">🎃 BLOCKED</span>' : '',
  ].join('');
  return `<div class="row-cards">${slots}</div><div class="badges">${badges}</div>`;
}

function terraceHtml(state, row, selected) {
  const youScore = rowScore(state, 'you', row);
  const rivalScore = rowScore(state, 'rival', row);
  const telegraphed = state.telegraph && state.telegraph.row === row
    && state.turn === 'you' && state.mode !== 'puzzle';
  const plantable = selected !== null && state.turn === 'you'
    && state.you.rows[row].length < 3 && !state.you.blocked[row];
  return `<section class="terrace ${plantable ? 'plantable' : ''} ${telegraphed ? 'telegraphed' : ''}"
      data-row="${row}" style="--tint:${ROWS[row].tint}">
    <div class="score rival-score ${rivalScore > youScore ? 'leading' : ''}">${rivalScore}${rivalScore > youScore ? ' ✓' : ''}</div>
    ${rowCardsHtml(state, 'rival', row)}
    <div class="terrace-name">${telegraphed ? '⚠️ RIVAL PLANTS HERE ⚠️' : ROWS[row].name}</div>
    ${rowCardsHtml(state, 'you', row)}
    <div class="score you-score ${youScore > rivalScore ? 'leading' : ''}">${youScore}${youScore > rivalScore ? ' ✓' : ''}</div>
  </section>`;
}

function harvestPips(count) {
  return [0, 1, 2].map((i) =>
    `<span class="pip ${i < count ? 'lit' : ''}">🌾</span>`).join('');
}

export function boardHtml(state, selected) {
  const rival = rivalAt(state.level);
  const toolsLeft = toolLimit(state, 'you') - state.you.toolsUsed;
  const decider = state.harvests.you === 2 && state.harvests.rival === 2;
  const hand = state.you.hand.map((card, i) => `
    <button class="hand-card ${selected === i ? 'selected' : ''}" data-hand="${i}"
      aria-label="Select ${card.value} of ${card.suit}">${cardHtml(card)}</button>`).join('');
  const tools = TOOLS.map((tool, i) => `
    <button class="tool" data-tool="${tool.id}"
      ${toolsLeft <= 0 || state.turn !== 'you' ? 'disabled' : ''}>
      <span class="tool-icon">${tool.icon}</span>
      <span class="tool-text"><b>${tool.name}</b><small>${tool.blurb}</small></span>
      <kbd>${i + 1}</kbd>
    </button>`).join('');
  const modeTag = state.mode === 'puzzle'
    ? `🧩 PUZZLE ${state.puzzleIndex + 1}/${PUZZLE_COUNT} · flip 2 terraces in 3 plants`
    : `${modeLabel(state)} · Season ${state.season}`;
  return `
  <header class="topbar">
    <div class="logo">🌾 PANEN RAYA</div>
    <div class="mode-tag">${modeTag}</div>
    <div class="big-score ${decider ? 'decider' : ''}">
      <span>YOU ${harvestPips(state.harvests.you)}</span>
      <b>${state.harvests.you} — ${state.harvests.rival}</b>
      <span>${harvestPips(state.harvests.rival)} ${rival.name}</span>
    </div>
  </header>
  <div class="rival-strip" style="--hue:${rival.hue}">
    <span class="rival-face">${rival.face}</span>
    <div class="rival-id"><b>${rival.name}</b> · ${rival.title}
      <small>${rival.tell}</small></div>
    <div class="weather-banner">${state.weather.icon} <b>${state.weather.name}</b>
      <span>${state.weather.blurb}</span>
      <small>next: ${state.forecast.icon} ${state.forecast.name}</small></div>
    <div class="rival-hand">${'<span class="card-back"></span>'.repeat(Math.min(state.rival.hand.length, 7))}
      <b>${state.rival.hand.length}</b></div>
    <div class="turn-clock">🌱 you ${state.turnsLeft.you} · rival ${state.turnsLeft.rival}</div>
  </div>
  <main class="terraces">${[0, 1, 2].map((r) => terraceHtml(state, r, selected)).join('')}</main>
  <div class="message">${decider ? '🏆 DECIDER SEASON — winner takes the match! ' : ''}${state.message || ''}</div>
  <footer class="dock">
    <div class="hand">${hand}</div>
    <div class="tools"><div class="tools-title">TOOLS · ${toolsLeft} left this season</div>${tools}</div>
  </footer>`;
}

export function titleHtml(state) {
  const ladder = RIVALS.map((rival, i) => `
    <div class="ladder-rung ${i === state.level ? 'next' : ''} ${i < state.level ? 'beaten' : ''}"
      style="--hue:${rival.hue}">
      <span class="rung-face">${rival.face}</span>
      <b>${i + 1}. ${rival.name}</b><small>${rival.title}</small>
    </div>`).join('');
  const modes = MODE_CARDS.map((mode) => `
    <button class="mode-card" data-mode="${mode.id}">
      <span class="mode-icon">${mode.icon}</span>
      <b>${mode.name}</b><small>${mode.blurb}</small>
    </button>`).join('');
  const fan = [
    { suit: 'rain', value: 7 }, { suit: 'gold', value: 3 },
    { suit: 'sun', value: 6 }, { suit: 'seed', value: 5 },
    { suit: 'stone', value: 4 },
  ].map((c, i) => `<div class="fan-card" style="transform:rotate(${(i - 2) * 6}deg)">${cardHtml({ ...c, id: `fan-${i}` })}</div>`).join('');
  return `
  <div class="title-screen">
    <div class="title-kicker">88 CARDS · 12 RIVAL FARMERS · 4 MODES · 12 PUZZLES · 6 COMBOS</div>
    <h1>PANEN <span>RAYA</span></h1>
    <p class="tagline">Plant cards on three rice terraces under changing weather.
      Outscore the rival on <b>2 of 3 rows</b> — a humble 3 in a combo beats a lonely 7,
      and the <b>Golden Paddy ★</b> is any suit you need.</p>
    <div class="fan">${fan}</div>
    <div class="mode-row">${modes}</div>
    <div class="ladder">${ladder}</div>
    <div class="keys">Click a mode to play · keys <kbd>←</kbd><kbd>→</kbd> pick card ·
      <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> plant row · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> tools · <kbd>M</kbd> mute</div>
  </div>`;
}

function historyHtml(state) {
  return state.history.map((h) => `
    <div class="history-row">
      <span>Season ${h.season} · ${h.weather || ''}</span>
      <b>${h.you.join(' · ')}</b><span class="vs">vs</span><b>${h.rival.join(' · ')}</b>
      <span>${h.winner === 'you' ? '🌾 yours' : h.winner === 'rival' ? '🍂 theirs' : '🤝 tied'}</span>
    </div>`).join('');
}

function statsHtml(state) {
  return `<div class="stats-row">
    <span>🔥 <b>${state.stats.combos}</b> combos</span>
    <span>🏔 best row <b>${state.stats.bestRow}</b></span>
    <span>🌱 <b>${state.stats.planted}</b> planted</span>
    <span>🛠 <b>${state.stats.tools}</b> tools</span>
  </div>`;
}

export function endHtml(state) {
  const won = state.matchWinner === 'you';
  const rival = rivalAt(state.level);
  const endlessLine = state.mode === 'endless'
    ? `<p>♾️ Endless streak: <b>${state.endlessStreak} seasons</b> survived.</p>` : '';
  const dailyLine = state.mode === 'daily'
    ? `<p>📅 Daily Terrace ${state.seed}: ${won ? 'harvested' : 'rained out'} `
      + `${state.harvests.you}–${state.harvests.rival}. Same deal for everyone today.</p>` : '';
  return `
  <div class="end-overlay">
    <div class="end-panel ${won ? 'won' : 'lost'}">
      <div class="end-emoji">${won ? '🌾🎉🏆🎉🌾' : '🍂🌧🍂'}</div>
      <h2>${won ? 'HARVEST FESTIVAL!' : 'THE RIVAL HARVESTS'}</h2>
      <p>${won
        ? `You out-planted ${rival.name} ${state.harvests.you}–${state.harvests.rival}. The terraces are yours.`
        : `${rival.name} takes it ${state.harvests.rival}–${state.harvests.you}. Read the trait, counter the telegraph, plant again.`}</p>
      ${endlessLine}${dailyLine}
      ${statsHtml(state)}
      <div class="history">${historyHtml(state)}</div>
      <div class="end-buttons">
        ${won && state.mode === 'campaign'
          ? '<button class="start-btn" data-action="next-rival">DRAFT A BOON · NEXT FARMER ▶</button>' : ''}
        <button class="start-btn alt" data-action="rematch">PLANT AGAIN ▶</button>
        <button class="start-btn alt" data-action="title">MODES</button>
      </div>
    </div>
  </div>`;
}

export function seasonEndHtml(state) {
  const label = state.seasonWinner === 'you' ? '🌾 Season yours!'
    : state.seasonWinner === 'rival' ? '🍂 Season theirs.' : '🤝 Season tied.';
  const streak = state.mode === 'endless'
    ? ` · ♾️ streak ${state.endlessStreak}` : '';
  return `<div class="season-banner"><b>${label}</b>
    <span>Harvests ${state.harvests.you}–${state.harvests.rival} · rows ${rowsWon(state, 'you')}–${rowsWon(state, 'rival')}${streak}
    · next weather ${state.forecast.icon} ${state.forecast.name}</span>
    <button class="start-btn small" data-action="next-season">NEXT SEASON ▶</button></div>`;
}

export function puzzleEndHtml(state) {
  const result = state.puzzleResult || { rowsWon: 0, solved: false };
  const puzzle = PUZZLES[state.puzzleIndex % PUZZLES.length];
  const last = state.puzzleIndex >= PUZZLES.length - 1;
  return `
  <div class="end-overlay">
    <div class="end-panel ${result.solved ? 'won' : 'lost'}">
      <div class="end-emoji">${result.solved ? '🧩🌾🎉' : '🧩🍂'}</div>
      <h2>${result.solved ? 'PUZZLE SOLVED!' : 'NOT QUITE'}</h2>
      <p>Puzzle ${state.puzzleIndex + 1}/12 — ${puzzle.name}: you flipped
        <b>${result.rowsWon} of 3</b> terraces. ${result.solved ? puzzle.hint : 'Try a different combo line.'}</p>
      ${statsHtml(state)}
      <div class="end-buttons">
        ${result.solved && !last
          ? '<button class="start-btn" data-action="next-puzzle">NEXT PUZZLE ▶</button>' : ''}
        <button class="start-btn alt" data-action="retry-puzzle">RETRY</button>
        <button class="start-btn alt" data-action="title">MODES</button>
      </div>
    </div>
  </div>`;
}
