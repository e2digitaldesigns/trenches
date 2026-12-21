import type { Run } from '../game/run';
import { rank, worth } from '../game/selectors';
import type { GameLength } from '../game/types';
import { read, write } from './storage';

export interface BestRun {
  score: number;
  day: number;
  rank: string;
  shot: boolean;
}

const KEEP = 10;
const key = (days: GameLength) => `best.${days}`;

export function bestRuns(days: GameLength): BestRun[] {
  const saved = read(key(days));
  return Array.isArray(saved) ? saved : [];
}

/** Saves a finished run if it's one of the best on this device. */
export function addBestRun({ state }: Run) {
  const entry: BestRun = { score: worth(state), day: state.day, rank: rank(state), shot: state.over === 'shot' };
  write(key(state.days), [...bestRuns(state.days), entry].sort((a, b) => b.score - a.score).slice(0, KEEP));
}
