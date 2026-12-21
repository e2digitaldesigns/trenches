import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Move } from '../game/moves';
import { playMove, startRun, type Run } from '../game/run';
import type { GameLength } from '../game/types';
import { addBestRun } from './bestRuns';
import { GameContext } from './GameContext';
import { saveRun } from './savedRun';

interface Props {
  initial: Run;
  children: ReactNode;
}

/** Holds the current run and saves it after every move. */
export function GameProvider({ initial, children }: Props) {
  const [run, setRun] = useState(initial);
  const latest = useRef(initial); // two quick clicks must not both play from the same state

  const load = useCallback((next: Run) => {
    latest.current = next;
    saveRun(next);
    setRun(next);
  }, []);

  const play = useCallback((move: Move) => {
    const next = playMove(latest.current, move);
    if (next === latest.current) return;
    if (next.state.over) addBestRun(next);
    load(next);
  }, [load]);

  const start = useCallback((days: GameLength) => load(startRun(days)), [load]);
  const game = useMemo(() => ({ run, state: run.state, play, start, load }), [run, play, start, load]);
  return <GameContext value={game}>{children}</GameContext>;
}
