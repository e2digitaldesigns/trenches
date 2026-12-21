import type { GameState } from '../types';
import { newsDay } from './news';
import { paperDay } from './paper';
import { secDay } from './sec';
import { closePrices, driftPrices, onWall } from './stocks';

/** A day on the exchange. */
export function wallDay(s: GameState) {
  if (!onWall(s)) return;
  driftPrices(s);
  paperDay(s);
  newsDay(s);
  closePrices(s);
  // One investigator at a time is enough.
  if (!s.pending.some(p => p.type === 'audit' || p.type === 'doyle')) secDay(s);
}
