import { book } from '../ledger';
import { say } from '../log';
import { enforcer, sendCrew } from '../payback';
import type { GameState, Robbery } from '../types';
import { findRunner, lieutenant } from './members';
import { guardsStop } from './muscle';

/** Somebody went after your product. Returns false if the guards stopped it. The product should already be gone. */
export function stolenFrom(s: GameState, robbery: Robbery, line: string): boolean {
  if (guardsStop(s, robbery.victim, robbery.lost, { place: findRunner(s, robbery.to ?? robbery.victim ?? -1)?.post?.place })) return false;
  book(s, 'stolen', -Math.round((robbery.units ?? 0) * (robbery.cost ?? 0)));
  say(s, line, 'bad');
  const helper = lieutenant(s) && enforcer(s, robbery);
  if (helper) sendCrew(s, robbery, helper, true); // the lieutenant handles it without asking
  else s.pending.push(robbery);
  return true;
}
