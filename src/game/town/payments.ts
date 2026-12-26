import { RULES } from '../config/rules';
import type { GameState } from '../types';

/** Pays from your coat first, then the bank. Returns false if you can't cover it. */
export function spend(s: GameState, n: number): boolean {
  if (s.cash + s.bank < n) return false;
  const fromCash = Math.min(s.cash, n);
  s.cash -= fromCash;
  s.bank -= n - fromCash;
  return true;
}

export function addStars(s: GameState, n: number) {
  s.stars = Math.min(RULES.maxStars, s.stars + n);
}
