# GOL! Mini Soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/AhmadTurki182/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/AhmadTurki182/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A 2D canvas soccer game for the [make.fun Best Soccer Game bounty](https://make.fun/bounty/best-soccer-game-20261207-1600) ($100 in USDC): blue (you) against red (the computer),
four a side, two-minute matches that can end in a win, a draw or a loss.

## Play

- **Move:** WASD or arrow keys (Shift to sprint)
- **Shoot:** Space (toward the opponents' goal) or click the pitch to shoot at the mouse
- **Pass:** X, to the team-mate furthest ahead
- **Pause:** P · **Restart:** R · **Start:** Enter or click

The human drives the blue outfield player nearest the ball (gold ring). Red
plays itself, blue team-mates support, and both goalkeepers guard their goal.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game itself, posed with
`?shot=start|play|goal|end` (see `shots.json`).
