import { GOONS } from './config/goons';
import { SHARK } from './config/people';
import { RULES } from './config/rules';
import { STU } from './config/stu';
import { changeStu, debtLimit } from './stu';
import { isBoss } from './estate/properties';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { clampQty } from './quantity';
import { isEndless, place, room, stashRoom } from './selectors';
import { addToBag } from './trade';
import type { GameState, GoodId } from './types';

export type MoneyMove = 'repay' | 'borrow' | 'deposit' | 'withdraw';

export function moneyMax(s: GameState, kind: MoneyMove): number {
  switch (kind) {
    case 'repay': return Math.min(s.cash, s.debt);
    case 'borrow': return Math.max(0, debtLimit(s) - s.debt);
    case 'deposit': return isBoss(s) ? 0 : s.cash; // the bank wants clean money now
    case 'withdraw': return s.bank;
  }
}

/** The bank and the shark are in the Bronx, but once you have an office you can call them. */
export const canBank = (s: GameState) => Boolean(place(s).home) || isBoss(s);

/** Already in deep with the shark, so borrowing more doesn't buy extra time. */
export const inTrouble = (s: GameState) => s.debt >= GOONS.start || s.grudge > 0;

function repay(s: GameState, n: number) {
  s.cash -= n;
  s.debt -= n;
  changeStu(s, STU.repaid);
  if (s.debt) return;
  s.grudge = 0;
  const fast = s.day - s.stu.borrowedOn <= STU.fastDays;
  changeStu(s, STU.paidOff + (fast ? STU.fast : 0));
  say(s, `You're square with ${SHARK}.${fast && isEndless(s) ? ' Paid back fast, and he noticed.' : ''}`, 'good');
}

function borrow(s: GameState, n: number) {
  const graced = !inTrouble(s);
  s.cash += n;
  s.debt += n;
  s.record.borrowed += n;
  s.stu.borrowedOn = s.day;
  if (graced) s.graceUntil = s.day + GOONS.grace;
  say(s, `Borrowed ${money(n)} from ${SHARK}.${graced ? ` No goons through day ${s.graceUntil}.` : ''}`);
}

export function moveMoney(s: GameState, kind: MoneyMove, amount: number): boolean {
  const n = clampQty(amount, moneyMax(s, kind));
  if (!canBank(s) || !n) return false;
  if (kind === 'repay') repay(s, n);
  else if (kind === 'borrow') borrow(s, n);
  else {
    const toBank = kind === 'deposit' ? n : -n;
    s.cash -= toBank;
    s.bank += toBank;
  }
  return true;
}

/** With an office, somebody runs things back to the stash for you. Filling your own coat still takes being in the Bronx. */
export const canStash = (s: GameState, dir: 'in' | 'out') => Boolean(place(s).home) || (dir === 'in' && isBoss(s));

/** The most you can move in or out of the stash right now. */
export function stashMax(s: GameState, id: GoodId, dir: 'in' | 'out'): number {
  if (!canStash(s, dir)) return 0;
  return dir === 'in' ? Math.min(s.bag[id], stashRoom(s)) : Math.max(0, Math.min(s.stash[id], room(s)));
}

/** Every addition costs more than the last: $500, $2,000, $4,500 and so on. */
export const stashSpacePrice = (s: GameState) => RULES.stashPrice * (s.stashSpace / RULES.stashBonus + 1) ** 2;

/** You can call this in from anywhere. */
export function buyStashSpace(s: GameState): boolean {
  const price = stashSpacePrice(s);
  if (!isEndless(s) || s.cash < price) return false;
  s.cash -= price;
  book(s, 'gear', -price);
  s.stashSpace += RULES.stashBonus;
  say(s, `You paid ${money(price)} for more stash space. It holds ${s.stashSpace} now.`, 'good');
  return true;
}

export function addToStash(s: GameState, id: GoodId, n: number, price: number) {
  const had = s.stash[id];
  if (isEndless(s)) s.stashPaid[id] = (s.stashPaid[id] * had + price * n) / (had + n);
  s.stash[id] += n;
}

export function moveStash(s: GameState, id: GoodId, dir: 'in' | 'out', qty: number): boolean {
  const n = clampQty(qty, stashMax(s, id, dir));
  if (!n) return false;
  if (dir === 'in') {
    addToStash(s, id, n, s.paid[id]);
    s.bag[id] -= n;
  } else {
    // Classic games never kept track of what stashed goods cost.
    if (isEndless(s)) addToBag(s, id, n, s.stashPaid[id]);
    else s.bag[id] += n;
    s.stash[id] -= n;
  }
  return true;
}
