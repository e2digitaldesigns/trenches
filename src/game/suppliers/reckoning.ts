import { SUPPLY, supplierOf } from '../config/suppliers';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import type { GameState, SupplyDue } from '../types';
import { unitPrice } from './deal';
import { startWar } from './war';

export type DueChoice = 'pay' | 'makeUp' | 'refuse';

export interface DueQuote {
  /** Price of what you didn't buy. You pay it and get nothing. */
  cost: number;
  canPay: boolean;
  /** They only wait once. */
  canMakeUp: boolean;
}

export function dueQuote(s: GameState, { good, missing }: SupplyDue): DueQuote {
  const deal = s.supplies[good]?.deal;
  const cost = deal ? missing * unitPrice(deal) : 0;
  return { cost, canPay: s.cash >= cost, canMakeUp: !deal?.owed };
}

/** You came up short this month. Pay for it anyway, owe it, or refuse. */
export function answerDue(s: GameState, due: SupplyDue, choice: DueChoice): boolean {
  const supply = s.supplies[due.good];
  const { cost, canPay, canMakeUp } = dueQuote(s, due);
  if (!supply?.deal || (choice === 'pay' && !canPay) || (choice === 'makeUp' && !canMakeUp)) return false;
  s.pending.shift();
  if (choice === 'refuse') {
    startWar(s, supply);
    return true;
  }
  const { contact, unit } = supplierOf(due.good);
  if (choice === 'pay') {
    s.cash -= cost;
    book(s, 'suppliers', -cost);
    say(s, `You paid ${money(cost)} for ${due.missing} ${unit} you never took.`, 'bad');
  } else say(s, `You owe ${contact} ${due.missing} extra ${unit} this month, and the price went up.`, 'bad');
  Object.assign(supply.deal, { bought: 0, stretched: false, owed: choice === 'makeUp' ? due.missing : 0, endsOn: s.day + SUPPLY.month });
  return true;
}
