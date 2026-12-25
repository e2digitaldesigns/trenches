import { GIFTS } from './config/gifts';
import { chance } from './rng';
import type { GameState } from './types';

/**
 * How much a donation does, compared with paying exactly what they asked.
 * Small gifts buy little, the asking price is the best deal, and a fortune buys at most double.
 */
export function giftScale(paid: number, asked: number): number {
  if (paid <= 0 || asked <= 0) return 0;
  const r = paid / asked;
  return r <= 1 ? r ** GIFTS.under : Math.min(GIFTS.most, 1 + GIFTS.over * Math.log(r));
}

/** Whole steps from a scale, with the leftover as a chance of one more: 1.4 is one step, and a 40% chance of a second. */
export const rollSteps = (s: GameState, scale: number) => Math.floor(scale) + (chance(s, scale % 1) ? 1 : 0);
