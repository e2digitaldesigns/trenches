import { GOONS } from './config/goons';
import { SHARK } from './config/people';
import { RULES } from './config/rules';
import { money } from './format';
import { say } from './log';
import { clampQty } from './quantity';
import { place, room } from './selectors';
import type { GameState, GoodId } from './types';

export type MoneyMove = 'repay' | 'borrow' | 'deposit' | 'withdraw';

export function moneyMax(s: GameState, kind: MoneyMove): number {
  switch (kind) {
    case 'repay': return Math.min(s.cash, s.debt);
    case 'borrow': return Math.max(0, RULES.debtLimit - s.debt);
    case 'deposit': return s.cash;
    case 'withdraw': return s.bank;
  }
}

/** Already in deep with the shark, so borrowing more doesn't buy extra time. */
export const inTrouble = (s: GameState) => s.debt >= GOONS.start || s.grudge > 0;

function repay(s: GameState, n: number) {
  s.cash -= n;
  s.debt -= n;
  if (s.debt) return;
  s.grudge = 0;
  say(s, `You're square with ${SHARK}.`, 'good');
}

function borrow(s: GameState, n: number) {
  const graced = !inTrouble(s);
  s.cash += n;
  s.debt += n;
  s.record.borrowed += n;
  if (graced) s.graceUntil = s.day + GOONS.grace;
  say(s, `Borrowed ${money(n)} from ${SHARK}.${graced ? ` No goons through day ${s.graceUntil}.` : ''}`);
}

export function moveMoney(s: GameState, kind: MoneyMove, amount: number): boolean {
  const n = clampQty(amount, moneyMax(s, kind));
  if (!place(s).home || !n) return false;
  if (kind === 'repay') repay(s, n);
  else if (kind === 'borrow') borrow(s, n);
  else {
    const toBank = kind === 'deposit' ? n : -n;
    s.cash -= toBank;
    s.bank += toBank;
  }
  return true;
}

/** The most you can move in or out of the stash right now. */
export const stashMax = (s: GameState, id: GoodId, dir: 'in' | 'out') => (dir === 'in' ? s.bag[id] : Math.max(0, Math.min(s.stash[id], room(s))));

export function moveStash(s: GameState, id: GoodId, dir: 'in' | 'out', qty: number): boolean {
  const n = clampQty(qty, stashMax(s, id, dir));
  if (!place(s).home || !n) return false;
  const toStash = dir === 'in' ? n : -n;
  s.bag[id] -= toStash;
  s.stash[id] += toStash;
  return true;
}
