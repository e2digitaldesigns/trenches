import { roundTo, shrinkingShare } from '../asks';
import { COURT } from '../config/court';
import { topConnections } from '../crew/lawyer';
import { funds } from '../funds';
import type { GameState } from '../types';

/** The share of what you have that a judge wants. It's smaller the richer you are, but it always hurts. */
export const fineShare = (wealth: number) =>
  Math.max(COURT.fineLeast, shrinkingShare(wealth, { share: COURT.fineShare, from: COURT.fineFrom, shrink: COURT.fineShrink }));

/** The fine before anybody makes a call. */
export const fineBase = (wealth: number) => Math.min(wealth, roundTo(wealth * fineShare(wealth), 3));

/** What your friends have taken off so far, and what your lawyer's connections do. */
export const fineOff = (s: GameState) =>
  Math.min(COURT.mostOff, Object.values(s.courtCase?.calls ?? {}).reduce<number>((sum, off) => sum + (off ?? 0), topConnections(s) * COURT.connections));

/** What you'd pay today. */
export const fineDue = (s: GameState) => roundTo(fineBase(funds(s)) * (1 - fineOff(s)), 3);
