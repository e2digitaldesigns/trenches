import { passDay } from '../day';
import type { GameState } from '../types';

/** Lets a day go by without leaving the office. */
export function endDay(s: GameState): boolean {
  passDay(s, { news: 'You ran things from the office.', inOffice: true });
  return true;
}
