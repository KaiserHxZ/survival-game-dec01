[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/KaiserHxZ/survival-game-dec01/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/KaiserHxZ/survival-game-dec01/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[Play Mirelight's bounty on make.fun](https://make.fun/bounty/best-survival-game-20261130-2200)

# Mirelight — Signal of the Reed Marsh

You are stranded on a foggy reed marsh. Gather reed, driftwood, stone, cattails and glowcaps, build a campfire and a reed shelter, and raise the Signal Lantern — then survive three nights until the rescue boat sees it at dawn.

## How to play

Open `game/index.html` in a desktop browser (no build step, no network, vanilla JavaScript + canvas), or serve the `game/` folder with any static server.

| Key | Action |
| --- | --- |
| WASD / arrows | Move (slower in water) |
| E (hold) | Gather the nearest node |
| Space / click | Swing at a threat |
| F | Eat (a cooked meal first, else a raw cattail) |
| C | Cook a cattail at a lit campfire |
| B | Feed the campfire a timber |
| 1–4 / click panel | Craft: Stone Axe, Campfire, Reed Shelter, Signal Lantern |
| M | Mute · R | Restart · Enter | Start |

## Survival

- **Health, hunger, warmth.** Hunger always falls; warmth falls faster at night and in rain. Starving or freezing drains health. Being fed and warm beside fire or shelter slowly heals you.
- **Trade-offs everywhere.** Timber can feed the fire or build the shelter and lantern. A cattail eaten raw is a snack; cooked at a fire it is a real meal. The axe costs stone and timber that the lantern also needs.
- **Threats.** Mire wisps hunt at night and keep their distance from a lit fire — drive one off and it drops a glowcap. Bog snappers guard the water and charge when you come close.
- **Day and night.** A clock, sun and moon, and changing light mark each day. Wisps grow more numerous each night. Rain and fog roll through on a seeded pattern.
- **Win.** Build the Signal Lantern on the camp clearing and live to the dawn after the third night. Lose all health and the marsh keeps you.

## Screenshots

The four screenshots in `screenshots/` are real renders of this game, captured in a headless browser from deterministic staged scenes (`?shot=cover|gather|build|night&seed=1`).

## Structure

- `game/index.html` — canvas page, no external files
- `game/src/main.js` — fixed-timestep loop and input glue
- `game/src/world.js` — seeded marsh generation (ponds, channel, nodes)
- `game/src/player.js` — movement and meters
- `game/src/gathering.js` — hold-to-gather nodes and respawns
- `game/src/crafting.js` — recipes, campfires, cooking, eating
- `game/src/threats.js` — wisps and snappers
- `game/src/daynight.js` — clock, light, weather
- `game/src/render.js` — world, creatures and HUD drawing
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised WebAudio sounds only
- `game/src/config.js` — all tuning · `game/src/random.js` — seeded RNG · `game/src/shots.js` — staged screenshot scenes
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json`

Original game: all names, art and sounds are original to this entry. MIT licensed — see `LICENSE`.
