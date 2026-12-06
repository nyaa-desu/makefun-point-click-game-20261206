# The Lighthouse Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nyaa-desu/makefun-point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nyaa-desu/makefun-point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the make.fun
[best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty. You are Wren, the new keeper of Gullrock Light, on your first night:
the great lamp is out, and dawn is coming. Explore the cottage, the cliff
path and the lamp room, talk to Old Bram (he remembers what you do), and
relight the lamp before the sun breaks over a dark tower.

## How to play

- **Click to walk** — Wren walks where you click, at once.
- **Click things to use them** — hotspots glow gold; hover one and the cursor
  tells you what answers back.
- **Click people to talk** — Bram's lines change with what you've done, and
  the logbook on his desk is worth re-reading: he writes in it while you work.
- **Inventory** — click an item to hold it out, then click something in the
  scene to use it on. Oil first, then the match. Never the match first.
  Bram's key opens the tower door; the gull on the cliff owes him money.
- **The dawn meter** runs while you play (never while you're reading or
  talking). If it empties with the lamp dark, dawn breaks and you lose.
- **M** mutes the WebAudio sounds (oscillators only, no audio files).

## The puzzles (story first, no combining everything with everything)

1. The cupboard holds the oil can; the mantel holds the storm matches.
2. Bram keeps the brass lamp-room key in his coat pocket — and his tea has
   gone cold. Pour him a mug from the kettle and he hands you the key.
3. The tower door takes the key. In the lamp room: oil in the lamp, then
   the match. The lamp catches, and Gullrock Light turns again.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files (Canvas 2D, no
libraries), and `game/index.html` plays offline in a desktop browser.

## Layout

- `game/index.html` — the page shell
- `game/src/main.js` — boot and frame loop
- `game/src/config.js` — every tuned number, in one place
- `game/src/data.js` — the story: items, dialogue, scenes, hotspots
- `game/src/state.js` — game state and what each hotspot does
- `game/src/input.js` — mouse, keyboard, walking, cursor
- `game/src/render.js` — the three painted scenes and all the UI
- `game/src/audio.js` — WebAudio oscillator sounds
- `game/src/shots.js` — deterministic `?shot=` states for the screenshots
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` to
  `/output`, writes `dossier.json`)
- `screenshots/` — four real renders of the game's own code
- `shots.json` — each screenshot's `?shot=` URL

## License

MIT — see [LICENSE](LICENSE).
