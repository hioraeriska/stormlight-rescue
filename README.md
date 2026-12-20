# Stormlight Rescue — Seaplane Fire & Rescue

![make.fun competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)
![rank](https://make.fun/badge/best-flight-game-20261220-1200/hioraeriska/stormlight-rescue/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261220-1200/hioraeriska/stormlight-rescue/reward.svg)

A complete flight game for the make.fun [best flight game](https://make.fun/c/best-flight-game-20261220-1200)
competition. You fly a twin-float rescue seaplane over one recognisable coast
through three acts — Dawn Harbor, The Fireline, and Stormlight — nine sorties
in all: harbor gates, winch rescues off boats in rising wind, a canyon photo
run, lake scooping and fireline water drops, a thermal climb, aurora night
gates, a storm ship rescue, and a final landing on Runway 27.

The flying rewards throttle and turn discipline: a full 2,400 L tank raises
your stall speed, steep banks stall sooner, scooping is heavy drag, thermals
lift you at idle throttle, and the Act III gale pushes you off station during
winch work. Between acts the aircraft is refitted — Harbor Floats, Fireline
Tank, Storm Kit — and medals run from Rescue Pilot to the Stormlight Cross.

## Play

Open `game/index.html` in a desktop browser (any static server works, no
network needed). Arrows/WASD pitch and bank, Shift/Ctrl throttle, hold the
mouse to steer, `C` toggles cockpit/chase view, `B` scoops water, `Space`
drops the tank, `G` gear, `F` flaps, `P` pause. Sound is synthesised live
with WebAudio; there are no audio files.

## Structure

- `game/src/config.js` — acts, nine sorties, refits, tuning
- `game/src/world.js` — the seeded rescue coast: harbor, canyon, lake, fireline
- `game/src/physics.js` — flight model: payload stall, thermals, wind, landings
- `game/src/missions.js` — objective state machine and scoring
- `game/src/render.js` — pseudo-3D world renderer, three act palettes
- `game/src/aircraft.js` — hero seaplane and lit six-gauge cockpit
- `game/src/hud.js` — sortie card, compass, attitude, moving map, debrief
- `game/src/input.js`, `audio.js`, `effects.js`, `shots.js`, `main.js`

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the
output directory and writes the judge dossier with the kit library.

MIT licensed.
