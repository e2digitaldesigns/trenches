import { supplierOf } from '../config/suppliers';
import { passDay } from '../day';
import { isBoss } from '../estate/properties';
import { money } from '../format';
import { addToStash } from '../homeBase';
import { say } from '../log';
import { clampQty } from '../quantity';
import type { GameState, GoodId } from '../types';
import { orderMax, unitPrice } from './deal';

/** The first order from a supplier comes the same day. After that, each one takes a day. */
export const orderTakesDay = (s: GameState, good: GoodId) => Boolean(s.supplies[good]?.ordered);

/** Orders go straight to your stash. One that takes a day is there the next morning, before the crew stocks up. */
export function order(s: GameState, good: GoodId, qty: number): boolean {
  const supply = s.supplies[good];
  if (!supply?.deal) return false;
  const { deal } = supply;
  const n = clampQty(qty, orderMax(s, deal));
  if (!n) return false;
  const takesDay = orderTakesDay(s, good);
  const price = unitPrice(deal);
  const { contact, unit } = supplierOf(good);
  const landed = `${n} ${unit} landed in your stash for ${money(n * price)}.`;
  s.cash -= n * price;
  deal.bought += n;
  supply.ordered = true;
  addToStash(s, good, n, price);
  if (takesDay) passDay(s, { news: `You waited a day on ${contact}. ${landed}`, inOffice: isBoss(s) });
  else say(s, landed, 'good');
  return true;
}
