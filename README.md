# Gobble Run — Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Suharwan93/gobble-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Suharwan93/gobble-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original turkey escape game that plays offline in a desktop browser. Thanksgiving is coming and the turkey is not on the menu: run 600 metres of farmyard to the forest gate while the farmer chases from behind. Jump fences and the brick oven, dodge the falling carving knives, splash through puddles, and grab corn on the way. Three lives, a score, a best score, and two endings: caught, or escaped.

## Play it

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in a desktop browser.

- **Move:** ← → or A / D
- **Jump:** Space, ↑ / W, or click / tap
- **Pause:** P or Esc · **Mute:** M · **Start / restart:** Enter or click

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hgg8xs97)</sub>
