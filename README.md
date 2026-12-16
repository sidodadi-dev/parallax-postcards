# Parallax Postcards — a spot-the-difference atlas

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sidodadi-dev/parallax-postcards/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sidodadi-dev/parallax-postcards/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game built for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
Every scene is a vintage postcard drawn procedurally on a 2D canvas — no images,
no fonts, no network requests, no libraries. Open `game/index.html` in a desktop
browser (or serve `game/` with any static server) and play.

## How to play

Two near-identical postcards sit side by side. Click (or tap) a difference on
either card: a coral ring stamps both cards, the big counter drops, and your
combo grows. A wrong click shakes the card, breaks the combo and, in timed
modes, costs 5 seconds. Hold the mouse still on a card (or press **G**) to raise
the magnifying lens. Keys: **H** hint, **P** pause, **M** mute, arrow keys move
the keyboard cursor, **Enter** guesses, **Esc** goes back.

## Depth, in numbers

- **24 scenes** across **6 worlds** (Dawn Harbor, Night Market, Glass Garden,
  Mountain Station, Old Library, Kite Festival), four postcards per world, each
  with its own palette, weather light and seeded scatter of props.
- **288 defined differences** (12 per scene, drawn from 84 hand-placed
  difference slots, 14 per world) of **8 kinds**: missing object, colour change,
  moved object, size change, facing flip, text/number change, pattern change and
  missing shadow. Difficulty picks 8 / 10 / 12 of them per run.
- **5 modes**: Campaign (atlas map of 24 nodes, 1–3 stars each, unlock chain),
  Timed Sprint (90-second chain, finds buy time), Zen (no timer), Daily Postcard
  (date-seeded scene), and Pass-and-Play Duel (two players alternate turns,
  a mistake passes the turn).
- **24 achievements**, persistent progress in `localStorage` (stars, stats,
  unlocks, mute), combo/streak scoring, limited shrinking-ring hints, a
  magnifying lens, pause, results screen with rank (S/A/B/C) and the full list
  of differences, synthesized WebAudio sound effects and an optional ambient pad.

## Layout

- `game/index.html`, `game/style.css` — the page shell.
- `game/src/scene-catalog.js` — the 6 worlds and 24 scenes.
- `game/src/differences.js` — difference kinds, slots registry, picking.
- `game/src/paint-kit.js` — shared procedural painting primitives.
- `game/src/scene-painters-*.js` — one painter pair per file (two worlds each).
- `game/src/game-state.js` — runs, scoring, timers, stars.
- `game/src/input.js`, `game/src/magnifier.js`, `game/src/audio-synth.js`.
- `game/src/campaign-map.js`, `game/src/screens.js`, `game/src/achievements.js`,
  `game/src/storage.js`, `game/src/screenshots-mode.js`, `game/src/main.js`.
- `main.ts` copies `game/` and `screenshots/` to the output directory and writes
  `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

Screenshot states are reproducible with `?shot=1` … `?shot=4` on the game URL.

MIT licensed — see `LICENSE`.
