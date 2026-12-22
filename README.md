# The Flooded Glasshouse

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/romliftrman/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/romliftrman/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original one-room escape game for the browser: a botanical glasshouse
at night, rain on the dome, the pool rising, and an iron door with three
locks between you and dawn.

## Play

Serve `game/` with any static HTTP server and open `index.html`
(no network, no build step, keyboard + mouse):

- Click objects to inspect them; hover names what answers.
- Click an inventory item to hold it, then click where it belongs.
- **H** hint (the button glows once the room has stalled), **R** reset,
  **Esc** step back from a close-up, **Tab** cycle held item, **0–9**
  type on the cabinet lock and door keypad.

## The three locks

1. **Glass cabinet (3 digits)** — the chalk tally board counts the
   blooms in plain sight: moonflowers, fern fronds, orchids.
   Inside: a brass key and pruning shears.
2. **Brass valve dial (3 symbol rings)** — cut the ivy with the shears,
   then turn the rings to the order carved in the mural over the pool.
   The potting-bench drawer releases a battery; the bench holds a UV torch.
3. **Door keypad (4 digits) + brass key** — the plaque reads EST. 189
   and moss eats the last digit; the lit UV torch shows the keeper's
   painted digit. Then turn the brass key.

## Layout

- `game/index.html`, `game/style.css` — page frame
- `game/src/state.js` — state, puzzle constants, hint ladder
- `game/src/room.js` — the single-frame room painting + hotspots
- `game/src/panels.js` — cabinet / dial / keypad close-ups
- `game/src/inventory.js` — inventory bar, narration, buttons
- `game/src/puzzles.js` — lock logic and item use
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized WebAudio (rain, clicks, locks)
- `game/src/main.js` — boot, render loop, `?shot=1..4` screenshot presets
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
