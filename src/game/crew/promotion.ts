import { CREW } from '../config/crew';
import { say } from '../log';
import type { GameState, Runner } from '../types';
import { findRunner } from './members';
import { recall } from './posts';

export const daysWorked = (s: GameState, r: Runner) => s.day - r.hiredOn;
export const canPromote = (s: GameState, r: Runner) => s.lieutenant === null && daysWorked(s, r) >= CREW.lieutenantAfter;

/** Puts someone in charge of the street. They stop working a corner. */
export function promote(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r || !canPromote(s, r)) return false;
  recall(s, id);
  r.wage *= CREW.lieutenantWage;
  s.lieutenant = id;
  say(s, `${r.name} is your lieutenant now. They run the street for you.`, 'good');
  return true;
}
