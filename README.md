# Panen Raya — Harvest Rows

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/qolbyadha14/panen-raya/rank.svg)](https://make.fun/c/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/qolbyadha14/panen-raya/reward.svg)](https://make.fun/c/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entry for [make.fun](https://make.fun/c/best-card-game-20261218-0000) — a
bright rice-terrace card battler: **56 cards, 3 terrace rows, 8 rival
farmers, 4 combos**, and a Harvest Queen waiting at the top of the ladder.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- Each season is **6 planting turns** across three terraces. Click a card,
  click a terrace. Win **2 of 3 rows** to take the season; first to
  **3 harvests** wins the match.
- Rows score card values **plus combos**: Irrigation Trio (3 of a suit)
  +7, Staircase (3 in a run) +6, Mixed Garden (3 suits) +4, Pair +3.
  A humble 3 in a combo beats a lonely 7.
- Four original suits told apart by colour **and shape** — Rain, Sun,
  Seed, Stone — values 1–7, two copies each in a 56-card deck.
- Once per season, spend a tool: **RAINFALL** +4 to a row, **SCARECROW**
  blocks a rival row, **SUNBURST** plants an extra card. The rival has
  tools too.
- **8 rival farmers**, each with a printed trait (Patient, Greedy,
  Combo Weaver, Row Blocker, Rain Dancer, Stone Wall, Mirror, Harvest
  Queen) and a **telegraphed target row** — read them, counter them.
  Win a match, draft 1 of 3 boons, climb.
- Keys: **←/→** pick card, **Q/W/E** plant row, **1/2/3** tools, **M** mute.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/`
  split by job: `cards.js` data, `rules.js` pure rules core,
  `rivals.js` the ladder, `rival-ai.js` trait planting + telegraph,
  `render.js` terraces, `audio.js` synth sounds, `shots.js` screenshot
  scenes, `main.js` turn flow).
- `screenshots/` — cover (a live telegraph decision), title ladder, win, loss.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- Any static file server pointed at `game/` works for play-testing.

MIT licensed (see `LICENSE`). Original idea, art, names and sounds — no
commercial game's cards, characters or music anywhere near the terraces.
