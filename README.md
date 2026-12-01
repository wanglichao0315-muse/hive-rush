# hive-rush

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/wanglichao0315-muse/hive-rush/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/wanglichao0315-muse/hive-rush/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Hive Rush — guard the amber hive.** An original arcade arena game on a honeycomb field: fly Pip the guard bee with WASD or the arrow keys, aim with the mouse, hold click or Space to sting. Dustmites dart, gloomwasps hunt in lunges, hornbeetles bulldoze and split into mites. Every raider you sting can drop pollen — catch it to build a combo that multiplies your kill score, and a daring grab beside a live raider pays +25. Waves keep coming, faster and meaner; three hearts, then the hive falls and your final score is tallied.

Play it: serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) — keyboard and mouse, no network, no build step.

The source is split by job: `js/config.js` the tuning and palette, `js/random.js` the seeded RNG, `js/audio.js` synthesised WebAudio sound, `js/input.js` keyboard and mouse, `js/player.js` Pip the bee, `js/enemies.js` the raiders and their waves, `js/pickups.js` pollen, combos and particles, `js/hud.js` the score, lives, wave and screens, `js/world.js` the rules that bind them, `js/shots.js` the screenshot scenes, `js/main.js` the boot and frame loop. `main.ts` at the root hands the game in: it copies `game/` and `screenshots/` to the output and writes the dossier with the kit's vendored library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7r95c7nt&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
