import { book } from './ledger';
import type { GameState, LedgerLine } from './types';

/** Everything you could pay with today. */
export const funds = (s: GameState) => s.cash + s.bank;

/** Pays out of cash, then the bank. Returns false if you can't cover it. */
export function payOut(s: GameState, amount: number, line: LedgerLine): boolean {
  if (funds(s) < amount) return false;
  const fromCash = Math.min(s.cash, amount);
  s.cash -= fromCash;
  s.bank -= amount - fromCash;
  book(s, line, -amount);
  return true;
}
