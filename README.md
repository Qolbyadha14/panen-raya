# Panen Raya — Harvest Rows

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/qolbyadha14/panen-raya/rank.svg)](https://make.fun/c/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/qolbyadha14/panen-raya/reward.svg)](https://make.fun/c/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entry for [make.fun](https://make.fun/c/best-card-game-20261218-0000) — a
bright rice-terrace card battler: **88 cards, 12 rival farmers, 4 modes,
12 puzzles, 6 combos**, changing season weather, and a Harvest Queen
waiting at the top of the ladder.

## Modes

- 🏆 **Campaign** — climb 12 rival farmers, draft 1 of 3 boons after
  every match win, dethrone Grandma Lastri, the Harvest Queen.
- 📅 **Daily Terrace** — one seeded match per calendar day; the deal is
  identical for everyone on Earth that day.
- 🧩 **Puzzle Rows** — 12 hand-built boards: rival rows are set, you
  plant exactly 3 cards (plus a tool) to flip 2 of 3 terraces.
- ♾️ **Endless Harvest** — survive escalating seasons; the rival gets
  sharper and the soil richer the longer your streak runs.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- Each season is **6 planting turns** across three terraces. Click a
  card, click a terrace. Win **2 of 3 rows** to take the season; first
  to **3 harvests** wins the match.
- Rows score card values **plus combos**: Triple Harvest +8, Irrigation
  Trio +7, Staircase +6, Mixed Garden +4, Pair +3, Same Suit +2. A
  humble 3 in a combo beats a lonely 7.
- Four original suits told apart by colour **and shape** — Rain, Sun,
  Seed, Stone — values 1–7, three copies each, plus 4 **Golden Paddy ★**
  wilds that count as any suit: an 88-card deck.
- **Season weather** blesses one suit (+1 per card): Monsoon, High Sun,
  Sprouting, Dry Wind. Next season's forecast is always shown, so hand
  keeping is a decision too.
- Once per season, spend a tool: **RAINFALL** +4 to a row, **SCARECROW**
  blocks a rival row, **SUNBURST** draws 2 and plants an extra card.
  The rival has tools too.
- **12 rival farmers**, each with a printed trait (Patient, Greedy,
  Combo Weaver, Row Blocker, Rain Dancer, Stone Wall, Mirror, Weather
  Reader, Gambler, Hoarder, Twin Sister, Harvest Queen) and a
  **telegraphed target row** — read them, counter them.
- Keys: **←/→** pick card, **Q/W/E** plant row, **1/2/3** tools, **M** mute.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/`
  split by job: `cards.js` deck/suits/weather, `rules.js` pure rules
  core, `rivals.js` the 12-farmer ladder, `rival-ai.js` trait planting
  + telegraph, `modes.js` campaign/daily/puzzle/endless, `render.js`
  terraces and screens, `audio.js` synth sounds, `shots.js` staged
  screenshot scenes, `main.js` turn flow).
- `screenshots/` — cover (the 2–2 decider vs the Queen), title with
  modes + ladder, win, loss.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- Any static file server pointed at `game/` works for play-testing.

MIT licensed (see `LICENSE`). Original idea, art, names and sounds — no
commercial game's cards, characters or music anywhere near the terraces.

## Iteration notes

v3 expands the proven terrace core: 56 → 88 cards (Golden Paddy wilds),
8 → 12 rival farmers, 4 → 6 combos, season weather with forecast, and
three new playable modes (Daily Terrace, 12 Puzzle Rows, Endless
Harvest) beside the campaign — with a 2–2 decider cover against the
Harvest Queen.
