import { isEndless, isLastDay } from './selectors';
import type { GameState } from './types';

export function finish(s: GameState): boolean {
  if (!isEndless(s) && !isLastDay(s)) return false;
  s.over = 'done';
  return true;
}
