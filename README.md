# Trenchcoat

A trading game set in 1980s New York, in the spirit of the classic drug-dealing calculator games. Buy low, sell high, pay back the shark, and stay alive for 30 days, 90 days, or as long as you can.

Trenchcoat is a working title.

## Run it

```sh
npm install
npm run dev      # play it locally
npm test         # run the tests
npm run lint
npm run build    # static files in dist/, ready for any static host
```

## How it's organized

| Folder | What's in it |
| --- | --- |
| `src/game` | The rules. Plain TypeScript with no React or browser code, one job per file. |
| `src/game/config` | Prices, odds, places and names. Change the balance here. |
| `src/game/crew` | The crew stage: hiring, corners, stealing, arrests and the lieutenant. |
| `src/game/court` | Dirty lawyers, the case against you, the fine and calling in favors. |
| `src/game/sitDowns` | Sending the consigliere to talk to a rival boss or a supplier. |
| `src/state` | The current run, saving, and best runs on this device. |
| `src/components` | The screens. One component per file, with its styles beside it. |
| `tests` | Rules, saves, save codes, and recorded runs from the original version. |

## Things to know

- **Every player action is a move** (`src/game/moves.ts`). Screens call `play(move)` and never change the state themselves.
- **Runs can be replayed.** A run keeps its seed and its moves, and the same two always give the same result. Only use the helpers in `rng.ts` for chance, never `Math.random`.
- **Changing the rules breaks old replays.** When you retune anything, raise `RULES_VERSION`. The tests in `originalRuns.test.ts` will fail to remind you. Players keep their saved runs either way.
- **Endless mode has stages** (`src/game/config/stages.ts`). A stage stays closed until its `built` flag is true.
