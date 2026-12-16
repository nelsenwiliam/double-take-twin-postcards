# Double Take — Twin Postcards

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nelsenwiliam/double-take-twin-postcards/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/nelsenwiliam/double-take-twin-postcards/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game about a pair of hand-drawn postcards that are
almost — but not quite — the same. Every scene is painted procedurally on
canvas at runtime; there are no image assets, no libraries and no network
requests. The two panels share one animation clock, so waves, gulls,
fireflies and chimney smoke move in perfect step: only the listed
differences ever differ.

## The postcards

1. **Harbor at Dusk** — 8 differences, 3:00. A lighthouse point, shore
   cottages with string lights, a sailboat coming home, and a sun that is
   not the size it was.
2. **Alpine Village Morning** — 10 differences, 4:00. Snow peaks, a clock
   tower, a drifting balloon, sheep, and a skater on the frozen lake.
3. **The Night Garden Observatory** — 12 differences, 5:00. A copper dome,
   a glowing glasshouse, an owl, a cat on the wall, and a moon that changes
   phase when you are not looking.

Differences are fair but not obvious: colours swapped, things quietly
missing, a clock telling another time, a signpost pointing the other way,
eyes closing. Each find is named in the message line ("Found — the owl fell
asleep") so a solved postcard reads like a little story.

## How to play

- **Click** a difference on either postcard. Found differences get a green
  ring and a check badge on both cards; the counter and pips track what is
  still hiding.
- **Hover** for a magnifier lens that zooms the artwork under your cursor.
- **Keyboard**: arrow keys move a reticle (Tab switches postcard), Enter
  marks, H spends a hint, R restarts, P pauses, M mutes.
- Quick successive finds build a **combo** (+25 points per step, chime
  climbing a semitone each time). A wrong click costs 25 points and 5
  seconds. Three hints per postcard pulse a shrinking ring on both panels
  for −150. Finishing banks a time bonus and earns 1–3 stars.

Sound is synthesized with WebAudio — find chimes, a wrong-guess thud, a
completion arpeggio — so the game ships no audio files.

## Run it

Any static server works, fully offline:

```sh
node serve.ts          # then open http://localhost:8080
```

or open `game/index.html` through any static file server. For the make.fun
grader, `node main.ts` copies `game/` and `screenshots/` to `/output` and
writes the dossier (`MAKEFUN_OUTPUT_DIR` stands in for `/output` locally).

## Layout

- `game/index.html` — page, HUD and styling
- `game/src/main.js` — round state, clock, render loop, input, magnifier
- `game/src/logic.js` — pure rules (hit-testing, scoring, combos, hints)
- `game/src/audio.js` — synthesized WebAudio chimes
- `game/src/paint.js` — shared canvas drawing primitives
- `game/src/scenes/harbor.js`, `alpine.js`, `garden.js` — one painter plus
  its difference list per postcard
- `game/src/scenes.js` — the catalogue, in play order
- `tests/logic.test.mjs` — `node --test tests/logic.test.mjs`

Screenshot staging: `game/index.html?shot=harbor|alpine|garden|complete`
renders a mid-hunt moment with a pinned animation clock, which is how the
screenshots in `screenshots/` were taken.
