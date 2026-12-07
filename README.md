# point-click-game-makefun

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/marijuana8041-lab/point-click-game-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/marijuana8041-lab/point-click-game-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light of Gull Rock** — a complete, original point and click adventure
that plays offline in a desktop browser from its own files. Mira, the lighthouse
keeper's apprentice, has one dusk to light the lamp before the supply ship passes
Gull Rock by: find the brass key under the doormat, open the shed for lamp oil,
trade a smoked fish with Barnaby the cat for the keeper's hidden matches, oil the
swollen lighthouse door, and light the great lens. The cat remembers what you did
— his dialogue changes as the story moves — and Mira walks where you click, then
acts on arrival, with a cursor that always says what will answer back.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no dependencies: `game/index.html` and its ES
modules under `game/src/` are the whole game. Click to walk, click a hotspot to
look, take, talk or open, select an inventory item and click the world to use it.
`?shot=start|play|puzzle|win` stages the four screenshot scenes.

## The game

- `game/src/config.js` — tuning numbers, palette and field size
- `game/src/story.js` — dialogue, hotspot definitions and the puzzle script
- `game/src/world.js` — scenes, walking, inventory and the puzzle rules
- `game/src/render.js` — every picture: the painted dusk, cottage, lighthouse, Mira and Barnaby
- `game/src/input.js` — mouse, hover verbs and click-to-walk
- `game/src/audio.js` — small sounds synthesised with WebAudio
- `game/src/shots.js` — the four screenshot scenes, played forward by the real rules
- `game/src/main.js` — boot and the fixed-step loop

## Screenshots

`1-start.png` is the cover: the title over the yard at dusk. `2-play.png` shows
mid-game with three inventory objects and Barnaby talking. `3-puzzle.png` is the
lamp room with the lamp filled and the matches ready. `4-win.png` is the lamp lit.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4xn0pfy8&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
