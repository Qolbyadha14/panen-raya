// Panen Raya v3 — turn flow for all four modes: pick a mode on the
// title screen, select a card, plant it on a terrace, watch the rival
// answer its own telegraph, draft boons up the 12-farmer ladder.
import { BOONS } from './cards.js';
import {
  newMatch, plantCard, rowCombo, startSeason, useTool,
} from './rules.js';
import { rivalIntent, rivalTurn } from './rival-ai.js';
import {
  boardHtml, endHtml, puzzleEndHtml, seasonEndHtml, titleHtml,
} from './render.js';
import { startMode, startPuzzle } from './modes.js';
import { stageShot } from './shots.js';
import {
  isMuted, playCombo, playHarvestLoss, playHarvestWin, playPlant,
  playPuzzleSolved, playSelect, playTool, setMuted,
} from './audio.js';

const app = document.getElementById('app');
const shot = new URLSearchParams(location.search).get('shot');
let state = shot ? stageShot(shot) : newMatch(20261219, 0, [], 'campaign');
let selected = shot === 'cover' ? 0 : null;
let pendingTool = null;
let drafting = false;
let campaignLevel = 0;
let campaignBoons = [];

function refreshTelegraph() {
  if (shot) return; // staged scenes keep their authored telegraph
  state.telegraph = state.screen === 'playing' && state.turn === 'you'
    ? rivalIntent(state) : null;
}

function draw() {
  refreshTelegraph();
  if (state.screen === 'title') app.innerHTML = titleHtml(state);
  else if (drafting) app.innerHTML = boardHtml(state, null) + boonDraftHtml();
  else if (state.screen === 'matchEnd') {
    app.innerHTML = boardHtml(state, null) + endHtml(state);
  } else if (state.screen === 'puzzleEnd') {
    app.innerHTML = boardHtml(state, null) + puzzleEndHtml(state);
  } else if (state.screen === 'seasonEnd') {
    app.innerHTML = boardHtml(state, null) + seasonEndHtml(state);
  } else app.innerHTML = boardHtml(state, selected);
}

function boonDraftHtml() {
  const choices = BOONS.filter((b) => !state.boons.includes(b.id)).slice(0, 3);
  const cards = (choices.length ? choices : BOONS.slice(0, 3)).map((boon) => `
    <button class="boon-card" data-boon="${boon.id}">
      <span class="boon-icon">${boon.icon}</span><b>${boon.name}</b>
      <p>${boon.blurb}</p></button>`).join('');
  return `<div class="end-overlay"><div class="end-panel won">
    <h2>🌾 DRAFT ONE BOON</h2>
    <p>It stays with you for the rest of the ladder.</p>
    <div class="boon-row">${cards}</div></div></div>`;
}

function afterPlayerMove() {
  selected = null;
  pendingTool = null;
  if (state.screen === 'puzzleEnd' && state.puzzleResult?.solved) {
    playPuzzleSolved();
  }
  draw();
  if (state.screen === 'playing' && state.turn === 'rival') {
    setTimeout(() => {
      rivalTurn(state);
      playPlant();
      if (state.screen === 'matchEnd') {
        if (state.matchWinner === 'you') playHarvestWin();
        else playHarvestLoss();
      }
      // Rival may start the next turn chain if you are out of turns.
      if (state.screen === 'playing' && state.turn === 'rival') {
        setTimeout(() => { rivalTurn(state); draw(); }, 650);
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
    if (state.mode !== 'puzzle') {
      state.message = 'Planted. The rival answers its telegraph…';
    }
    afterPlayerMove();
  }
}

function applyTool(tool, row) {
  if (useTool(state, 'you', tool, row)) {
    playTool();
    state.message = tool === 'sunburst'
      ? 'Sunburst! Drawn 2 — plant an extra card right now.'
      : 'Tool spent. The rival answers…';
    if (tool === 'sunburst') { pendingTool = null; draw(); }
    else afterPlayerMove();
  }
}

function beginMode(mode) {
  state = startMode(mode, campaignLevel, campaignBoons);
  selected = null;
  pendingTool = null;
  drafting = false;
  playPlant();
  draw();
  if (state.screen === 'playing' && state.turn === 'rival') {
    setTimeout(() => { rivalTurn(state); draw(); }, 650);
  }
}

app.addEventListener('click', (event) => {
  const modeBtn = event.target.closest('[data-mode]');
  const handBtn = event.target.closest('[data-hand]');
  const terrace = event.target.closest('[data-row]');
  const toolBtn = event.target.closest('[data-tool]');
  const actionBtn = event.target.closest('[data-action]');
  const boonBtn = event.target.closest('[data-boon]');
  if (modeBtn) { beginMode(modeBtn.dataset.mode); return; }
  if (boonBtn) {
    campaignBoons = [...state.boons, boonBtn.dataset.boon];
    campaignLevel = Math.min(state.level + 1, 11);
    drafting = false;
    beginMode('campaign');
    return;
  }
  if (actionBtn) {
    const action = actionBtn.dataset.action;
    if (action === 'start') beginMode('campaign');
    if (action === 'title') {
      state = newMatch(20261219, campaignLevel, campaignBoons, 'campaign');
      draw();
    }
    if (action === 'next-season') {
      startSeason(state);
      draw();
      if (state.turn === 'rival') {
        setTimeout(() => { rivalTurn(state); draw(); }, 650);
      }
    }
    if (action === 'rematch') beginMode(state.mode);
    if (action === 'next-rival') { drafting = true; draw(); }
    if (action === 'next-puzzle') {
      state = startPuzzle(state.puzzleIndex + 1);
      selected = null; draw();
    }
    if (action === 'retry-puzzle') {
      state = startPuzzle(state.puzzleIndex);
      selected = null; draw();
    }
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
    if (len) {
      selected = ((selected ?? -dir) + dir + len) % len;
      playSelect();
      draw();
    }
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
