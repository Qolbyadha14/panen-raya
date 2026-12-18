// Panen Raya — turn flow: select a card, plant it on a terrace, watch
// the rival answer its own telegraph, draft boons up the ladder.
import { BOONS } from './cards.js';
import { newMatch, plantCard, rowCombo, startSeason, useTool } from './rules.js';
import { rivalIntent, rivalTurn } from './rival-ai.js';
import { boardHtml, endHtml, seasonEndHtml, titleHtml } from './render.js';
import { stageShot } from './shots.js';
import {
  isMuted, playCombo, playHarvestLoss, playHarvestWin, playPlant,
  playSelect, playTool, setMuted,
} from './audio.js';

const app = document.getElementById('app');
const shot = new URLSearchParams(location.search).get('shot');
let state = shot ? stageShot(shot) : newMatch(20261218, 0, []);
let selected = null;
let pendingTool = null;
let drafting = false;
let seedCounter = 20261218;

function refreshTelegraph() {
  state.telegraph = state.screen === 'playing' && state.turn === 'you'
    ? rivalIntent(state) : null;
}

function draw() {
  refreshTelegraph();
  if (state.screen === 'title') app.innerHTML = titleHtml(state);
  else if (drafting) app.innerHTML = boardHtml(state, null) + boonDraftHtml();
  else if (state.screen === 'matchEnd') app.innerHTML = boardHtml(state, null) + endHtml(state);
  else if (state.screen === 'seasonEnd') app.innerHTML = boardHtml(state, null) + seasonEndHtml(state);
  else app.innerHTML = boardHtml(state, selected);
}

function boonDraftHtml() {
  const choices = BOONS.filter((b) => !state.boons.includes(b.id));
  const cards = (choices.length ? choices : BOONS).map((boon) => `
    <button class="boon-card" data-boon="${boon.id}"><b>${boon.name}</b><p>${boon.blurb}</p></button>`).join('');
  return `<div class="end-overlay"><div class="end-panel won">
    <h2>🌾 DRAFT ONE BOON</h2><p>It stays with you for the rest of the ladder.</p>
    <div class="boon-row">${cards}</div></div></div>`;
}

function afterPlayerMove() {
  selected = null;
  pendingTool = null;
  draw();
  if (state.screen === 'playing' && state.turn === 'rival') {
    setTimeout(() => {
      rivalTurn(state);
      playPlant();
      if (state.screen === 'matchEnd') {
        if (state.matchWinner === 'you') playHarvestWin(); else playHarvestLoss();
      }
      draw();
    }, 650);
  }
}

function plantSelected(row) {
  if (selected === null) return;
  const before = rowCombo(state.you.rows[row]).bonus;
  if (plantCard(state, 'you', selected, row)) {
    const after = rowCombo(state.you.rows[row]).bonus;
    if (after > before) playCombo(); else playPlant();
    state.message = 'Planted. The rival answers its telegraph…';
    afterPlayerMove();
  }
}

function applyTool(tool, row) {
  if (useTool(state, 'you', tool, row)) {
    playTool();
    state.message = tool === 'sunburst'
      ? 'Sunburst! Plant an extra card right now.'
      : 'Tool spent. The rival answers…';
    if (tool === 'sunburst') { pendingTool = null; draw(); } else afterPlayerMove();
  }
}

app.addEventListener('click', (event) => {
  const handBtn = event.target.closest('[data-hand]');
  const terrace = event.target.closest('[data-row]');
  const toolBtn = event.target.closest('[data-tool]');
  const actionBtn = event.target.closest('[data-action]');
  const boonBtn = event.target.closest('[data-boon]');
  if (boonBtn) {
    state.boons.push(boonBtn.dataset.boon);
    drafting = false;
    seedCounter += 104729;
    const next = newMatch(seedCounter, Math.min(state.level + 1, 7), state.boons);
    state = next;
    startSeason(state);
    draw();
    return;
  }
  if (actionBtn) {
    const action = actionBtn.dataset.action;
    if (action === 'start') { startSeason(state); playPlant(); }
    if (action === 'next-season') startSeason(state);
    if (action === 'rematch') {
      seedCounter += 104729;
      state = newMatch(seedCounter, state.level, state.boons);
      startSeason(state);
    }
    if (action === 'next-rival') drafting = true;
    draw();
    return;
  }
  if (state.screen !== 'playing' || state.turn !== 'you') return;
  if (handBtn) {
    selected = Number(handBtn.dataset.hand);
    pendingTool = null;
    playSelect();
    draw();
    return;
  }
  if (toolBtn) {
    const tool = toolBtn.dataset.tool;
    if (tool === 'sunburst') applyTool(tool, 0);
    else {
      pendingTool = tool;
      selected = null;
      state.message = tool === 'rainfall'
        ? 'Rainfall: click one of YOUR terraces for +4.'
        : 'Scarecrow: click a terrace to block the rival there.';
      draw();
    }
    return;
  }
  if (terrace) {
    const row = Number(terrace.dataset.row);
    if (pendingTool) applyTool(pendingTool, row);
    else plantSelected(row);
  }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (state.screen !== 'playing' || state.turn !== 'you') return;
  if (key === 'arrowright' || key === 'arrowleft') {
    const dir = key === 'arrowright' ? 1 : -1;
    const len = state.you.hand.length;
    selected = ((selected ?? -dir) + dir + len) % len;
    playSelect();
    draw();
  }
  const rowKeys = { q: 0, w: 1, e: 2 };
  if (key in rowKeys) {
    if (pendingTool) applyTool(pendingTool, rowKeys[key]);
    else plantSelected(rowKeys[key]);
  }
  const toolKeys = { 1: 'rainfall', 2: 'scarecrow', 3: 'sunburst' };
  if (key in toolKeys) {
    const tool = toolKeys[key];
    if (tool === 'sunburst') applyTool(tool, 0);
    else { pendingTool = tool; selected = null; draw(); }
  }
});

draw();
