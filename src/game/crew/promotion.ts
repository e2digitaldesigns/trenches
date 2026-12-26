import { CREW } from '../config/crew';
import { say } from '../log';
import type { GameState, Runner } from '../types';
import { findRunner, runners } from './members';
import { recall } from './posts';

const BAR = CREW.lieutenantBar;

export const daysWorked = (s: GameState, r: Runner) => s.day - r.hiredOn;
/** Good days left before you can promote someone. */
export const goodDaysLeft = ({ goodDays = 0 }: Runner) => Math.max(0, BAR.goodDays - goodDays);
/** Anyone who does a good job can be promoted. Whether they should be is another question. */
export const canPromote = (s: GameState, r: Runner) => s.lieutenant === null && !goodDaysLeft(r);

/** The first thing wrong with the idea of promoting someone, or null if they're ready. Only a consigliere can tell you this. */
export function whyNotReady(s: GameState, r: Runner): string | null {
  if (r.skimmed > 0) return "I don't like the look of their books";
  if (r.lastArrest !== undefined && s.day - r.lastArrest < BAR.noArrestFor) return 'They were in cuffs not long ago';
  if (r.loyalty < BAR.loyalty) return "Their heart isn't in it";
  if (r.nerve < BAR.nerve) return 'They fall apart under pressure';
  return null;
}

/** Everyone you could promote today, the best seller first. */
export const promotable = (s: GameState) => runners(s).filter(r => canPromote(s, r)).sort((a, b) => b.skill - a.skill);

/** Puts someone in charge of the street. They stop working a corner. */
export function promote(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r || !canPromote(s, r)) return false;
  recall(s, id);
  s.lieutenant = id;
  say(s, `${r.name} is your lieutenant now. They run the street for you.`, 'good');
  return true;
}
