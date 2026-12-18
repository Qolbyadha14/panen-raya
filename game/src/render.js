// Panen Raya — table rendering: title ladder, three terrace columns,
// rival telegraph, hand fan, tool belt, harvest end screens.
import { ROWS, TOOLS, suitOf } from './cards.js';
import { rowCombo, rowScore, rowsWon, toolLimit } from './rules.js';
import { RIVALS, rivalAt } from './rivals.js';

export function cardHtml(card, extraClass = '') {
  const suit = suitOf(card);
  return `<div class="card ${extraClass}" style="--suit:${suit.colour};--soft:${suit.soft}">
    <span class="corner">${card.value}</span>
    <svg viewBox="0 0 100 100" class="glyph"><path d="${suit.glyph}" fill="${suit.colour}" stroke="${suit.colour}" stroke-width="5" stroke-linejoin="round"/></svg>
    <span class="big-value">${card.value}</span>
    <span class="suit-name">${suit.name}</span>
  </div>`;
}

function rowCardsHtml(state, side, row) {
  const cards = state[side].rows[row];
  const slots = [0, 1, 2].map((i) => (cards[i]
    ? cardHtml(cards[i], state.lastPlay && state.lastPlay.cardId === cards[i].id ? 'just-planted' : '')
    : '<div class="slot"></div>')).join('');
  const combo = rowCombo(cards, side === 'you' && state.boons.includes('rich-soil'));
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
  const youLead = youScore > rivalScore;
  const rivalLead = rivalScore > youScore;
  const telegraphed = state.telegraph && state.telegraph.row === row && state.turn === 'you';
  const plantable = selected !== null && state.turn === 'you'
    && state.you.rows[row].length < 3 && !state.you.blocked[row];
  return `<section class="terrace ${plantable ? 'plantable' : ''}" data-row="${row}"
      style="--tint:${ROWS[row].tint}">
    <div class="score rival-score ${rivalLead ? 'leading' : ''}">${rivalScore}</div>
    ${rowCardsHtml(state, 'rival', row)}
    <div class="terrace-name">${telegraphed ? '⚠️ ' : ''}${ROWS[row].name}${telegraphed ? ' — RIVAL PLANTS HERE' : ''}</div>
    ${rowCardsHtml(state, 'you', row)}
    <div class="score you-score ${youLead ? 'leading' : ''}">${youScore}${youLead ? ' ✓' : ''}</div>
  </section>`;
}

function harvestPips(count) {
  return [0, 1, 2].map((i) => `<span class="pip ${i < count ? 'lit' : ''}">🌾</span>`).join('');
}

export function boardHtml(state, selected) {
  const rival = rivalAt(state.level);
  const toolsLeft = toolLimit(state, 'you') - state.you.toolsUsed;
  const hand = state.you.hand.map((card, i) => `
    <button class="hand-card ${selected === i ? 'selected' : ''}" data-hand="${i}"
      aria-label="Select ${card.value} of ${card.suit}">${cardHtml(card)}</button>`).join('');
  const tools = TOOLS.map((tool, i) => `
    <button class="tool" data-tool="${tool.id}" ${toolsLeft <= 0 || state.turn !== 'you' ? 'disabled' : ''}>
      <b>${tool.icon} ${tool.name}</b><small>${tool.blurb}</small><kbd>${i + 1}</kbd>
    </button>`).join('');
  return `
  <header class="topbar">
    <div class="logo">🌾 PANEN RAYA</div>
    <div class="goal">Season ${state.season} · win <b>2 of 3 terraces</b> · first to <b>3 harvests</b></div>
    <div class="harvests">YOU ${harvestPips(state.harvests.you)} <b>${state.harvests.you}–${state.harvests.rival}</b> ${harvestPips(state.harvests.rival)} ${rival.name}</div>
  </header>
  <div class="rival-strip" style="--hue:${rival.hue}">
    <span class="rival-face">${rival.face}</span>
    <div class="rival-id"><b>${rival.name}</b> · ${rival.title}
      <small>${rival.tell}</small></div>
    <div class="rival-hand">${'<span class="card-back"></span>'.repeat(Math.min(state.rival.hand.length, 7))} ${state.rival.hand.length} cards</div>
    <div class="turn-clock">🌱 turns left — you ${state.turnsLeft.you} · rival ${state.turnsLeft.rival}</div>
  </div>
  <main class="terraces">${[0, 1, 2].map((r) => terraceHtml(state, r, selected)).join('')}</main>
  <div class="message">${state.message || ''}</div>
  <footer class="dock">
    <div class="hand">${hand}</div>
    <div class="tools"><div class="tools-title">TOOL · ${toolsLeft} left this season</div>${tools}</div>
  </footer>`;
}

export function titleHtml(state) {
  const ladder = RIVALS.map((rival, i) => `
    <div class="ladder-rung ${i === state.level ? 'next' : ''} ${i < state.level ? 'beaten' : ''}"
      style="--hue:${rival.hue}">
      <span class="rung-face">${rival.face}</span>
      <b>${i + 1}. ${rival.name}</b><small>${rival.title}</small>
    </div>`).join('');
  const fan = [
    { suit: 'rain', value: 7 }, { suit: 'sun', value: 6 },
    { suit: 'seed', value: 5 }, { suit: 'stone', value: 4 },
  ].map((c, i) => `<div class="fan-card" style="transform:rotate(${(i - 1.5) * 7}deg)">${cardHtml({ ...c, id: `fan-${i}` })}</div>`).join('');
  return `
  <div class="title-screen">
    <div class="title-kicker">56 CARDS · 3 TERRACE ROWS · 8 RIVAL FARMERS · 4 COMBOS</div>
    <h1>PANEN <span>RAYA</span></h1>
    <p class="tagline">Plant cards on three rice terraces. Outscore the rival farmer
      on <b>2 of 3 rows</b> — a humble 3 in a combo beats a lonely 7.</p>
    <div class="fan">${fan}</div>
    <div class="how-row">
      <div class="how"><b>🌱 PLANT</b><p>6 turns a season. Click a card, click a terrace.
        Trio +7 · Staircase +6 · Mixed +4 · Pair +3.</p></div>
      <div class="how"><b>👀 READ THE RIVAL</b><p>Every farmer has a printed trait and
        telegraphs the row they will plant. Counter it.</p></div>
      <div class="how"><b>🏆 CLIMB</b><p>First to 3 harvests wins the match. Draft a boon,
        face the next farmer, dethrone the Harvest Queen.</p></div>
    </div>
    <div class="ladder">${ladder}</div>
    <button class="start-btn" data-action="start">🌾 START THE SEASON ▶</button>
    <div class="keys">Mouse, or keys <kbd>←</kbd><kbd>→</kbd> pick card · <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> plant row · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> tools · <kbd>M</kbd> mute</div>
  </div>`;
}

export function endHtml(state) {
  const won = state.matchWinner === 'you';
  const rival = rivalAt(state.level);
  const rows = state.history.map((h) => `
    <div class="history-row">
      <span>Season ${h.season}</span>
      <b>${h.you.join(' · ')}</b><span class="vs">vs</span><b>${h.rival.join(' · ')}</b>
      <span>${h.winner === 'you' ? '🌾 yours' : h.winner === 'rival' ? '🍂 theirs' : '🤝 tied'}</span>
    </div>`).join('');
  return `
  <div class="end-overlay">
    <div class="end-panel ${won ? 'won' : 'lost'}">
      <div class="end-emoji">${won ? '🌾🎉🌾' : '🍂🌧🍂'}</div>
      <h2>${won ? 'HARVEST FESTIVAL!' : 'THE RIVAL HARVESTS'}</h2>
      <p>${won
        ? `You out-planted ${rival.name} ${state.harvests.you}–${state.harvests.rival}. The terraces are yours — draft a boon and climb.`
        : `${rival.name} takes it ${state.harvests.rival}–${state.harvests.you}. Read the trait, counter the telegraph, plant again.`}</p>
      <div class="history">${rows}</div>
      <button class="start-btn" data-action="${won ? 'next-rival' : 'rematch'}">
        ${won ? 'DRAFT A BOON · NEXT FARMER ▶' : 'PLANT AGAIN ▶'}</button>
    </div>
  </div>`;
}

export function seasonEndHtml(state) {
  const label = state.seasonWinner === 'you' ? '🌾 Season yours!'
    : state.seasonWinner === 'rival' ? '🍂 Season theirs.' : '🤝 Season tied.';
  return `<div class="season-banner"><b>${label}</b>
    <span>Harvests ${state.harvests.you}–${state.harvests.rival} · rows won ${rowsWon(state, 'you')}–${rowsWon(state, 'rival')}</span>
    <button class="start-btn small" data-action="next-season">NEXT SEASON ▶</button></div>`;
}
