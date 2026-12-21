import type { GameState } from '../types';
import { fireBreaksOut } from './fires';
import { doyleVisits } from './irs';
import { isBoss } from './properties';
import { rivalMoves } from './rival';
import { tenantsDay } from './tenants';

/** What can go wrong with your buildings. One thing a day is plenty. */
export function estateTrouble(s: GameState) {
  if (!isBoss(s)) return;
  const struck = tenantsDay(s);
  if (!struck && !doyleVisits(s) && !fireBreaksOut(s)) rivalMoves(s);
}
