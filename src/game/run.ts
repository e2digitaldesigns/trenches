import { RULES_VERSION } from './config/rules';
import { applyMove, type Move } from './moves';
import { newGame } from './newGame';
import { newSeed } from './rng';
import type { GameLength, GameState } from './types';

/** A game in progress, plus everything needed to replay it from the start. */
export interface Run {
  rules: number;
  seed: number;
  days: GameLength;
  moves: Move[];
  state: GameState;
}

export const startRun = (days: GameLength, seed = newSeed()): Run => ({
  rules: RULES_VERSION, seed, days, moves: [], state: newGame(days, seed),
});

/** Plays a move and records it. Returns the same run if the move isn't allowed. */
export function playMove(run: Run, move: Move): Run {
  const state = applyMove(run.state, move);
  return state ? { ...run, moves: [...run.moves, move], state } : run;
}

/** Replays a run from its seed. Returns null if any move wasn't allowed. */
export function replay(days: GameLength, seed: number, moves: readonly Move[]): GameState | null {
  let state: GameState | null = newGame(days, seed);
  for (const move of moves) {
    state = applyMove(state, move);
    if (!state) return null;
  }
  return state;
}
