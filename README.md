# mochi-twin-teahouse

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mumumu363/mochi-twin-teahouse/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mumumu363/mochi-twin-teahouse/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mochi and the Twin Teahouse** — an original, complete spot-the-difference game in plain HTML5/JavaScript (no build step, no network, no image assets: every picture is drawn by the game's own canvas painters). Mochi's teahouse has a twin, and the twin is never quite the same. Two near-identical pictures sit side by side; find every difference hiding between them before the clock runs out.

## How it plays

- **Two twin pictures, one scene description.** Each stage is a single list of objects; the right panel is the same list with difference patches applied, so the only things that differ are the intended differences — no accidental drift.
- **Four stages, rising difficulty:** Teahouse Garden (10 differences), the Engawa Porch (11), Festival Stall (12) and Snowy Window (13), each with its own backdrop, clock and hint allowance.
- **Differences by design:** scarf and lantern colours, patterns turning from stripes to dots, a missing wind chime, one dango fewer, a bird facing the other way, a jar that slid sideways, a snowman's scarf, a bird that only exists in the twin.
- **Click either picture.** A find rings both panels with a vermillion marker and a check badge, bursts particles, and updates the big **LEFT** counter and its pips. A wrong click costs 5 seconds, shakes the panels and leaves a red X.
- **Time pressure you can feel:** a draining timer bar that turns red and pulses under 30 seconds.
- **Well-behaved hints:** limited per stage, a hint circles one unfound difference in a glowing dashed ring for a moment and costs 50 points — it never marks it found for you.
- **Score, combo, stars:** finds build a combo, clearing banks time and unused-hint bonuses, and each stage earns 1-3 stars and unlocks the next. Progress saves in localStorage.
- Time-up reveals the hiding places with blue rings so the next try is smarter.

## Controls

- Mouse / touch: click a difference in either picture; HINT, STAGES and RESTART buttons
- Keys: arrows move the hunt cursor, Enter/Space marks, H hint, R restart, P pause, Esc stages, 1-4 pick a stage

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## Source layout

- `game/js/stage-data.js` — the four stages: one object list plus difference patches each
- `game/js/scene-painters.js` — backdrops and every object painter (mochi, cat, lanterns, dango...)
- `game/js/panel-render.js` — twin panels, found markers, hint ring, miss marks, particles
- `game/js/hud-screens.js` — counter HUD, timer bar, stage-select map, clear/time-up cards
- `game/js/game-state.js` — rules: clicks, hints, clock, scoring, stars, saved progress
- `game/js/sound.js` — synthesised WebAudio chimes, no audio files
- `game/js/game-main.js` — canvas loop, input, screen flow, screenshot scenes

MIT licensed. Built for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
