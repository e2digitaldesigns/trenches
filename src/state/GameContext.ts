import { createContext } from 'react';
import type { Move } from '../game/moves';
import type { Run } from '../game/run';
import type { GameLength, GameState } from '../game/types';

export interface Game {
  run: Run;
  state: GameState;
  play: (move: Move) => void;
  start: (days: GameLength) => void;
  /** Swaps in a run from a save code. */
  load: (run: Run) => void;
}

export const GameContext = createContext<Game | null>(null);
