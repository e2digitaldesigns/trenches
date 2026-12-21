import { goodById } from '../config/goods';
import { SUPPLY, supplierOf, termsOf } from '../config/suppliers';
import { say } from '../log';
import { isEndless } from '../selectors';
import { logSales } from './salesLog';
import { customers, tradeOnMarket } from '../supplyDemand';
import type { GameState, GoodId, SupplyDeal } from '../types';

/** Counts what you and the crew sell, and what buyers paid for it. Suppliers are watching the totals. */
export function countSales(s: GameState, good: GoodId, n: number, made: number) {
  const before = s.record.sold[good];
  s.record.sold[good] += n;
  logSales(s, good, n, made);
  tradeOnMarket(s, good, n);
  const rumorAt = supplierOf(good).callsAt / 2;
  if (isEndless(s) && before < rumorAt && s.record.sold[good] >= rumorAt) {
    say(s, `People are talking about how much ${goodById(good).name.toLowerCase()} you move. Somebody bigger is paying attention.`);
  }
}

/** How much the other dealers want from you a day, on average. */
export const dealerDemand = (s: GameState, { good, size }: SupplyDeal) =>
  (termsOf(good, size).amount / SUPPLY.month) * (SUPPLY.dealerBase + SUPPLY.dealerPerRespect * s.respect) * customers(s, good);
