import { goodById } from './config/goods';
import { RULES } from './config/rules';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { clampQty } from './quantity';
import { isEndless, maxBuy, sellPrice } from './selectors';
import { countSales } from './suppliers/sales';
import { tradeOnMarket } from './supplyDemand';
import type { GameState, GoodId } from './types';

export function addToBag(s: GameState, id: GoodId, n: number, price: number) {
  const had = s.bag[id];
  s.paid[id] = (s.paid[id] * had + price * n) / (had + n);
  s.bag[id] += n;
}

export function removeFromBag(s: GameState, id: GoodId, n: number) {
  s.bag[id] -= n;
  if (!s.bag[id]) s.paid[id] = 0;
}

export function buy(s: GameState, id: GoodId, qty: number): boolean {
  const price = s.prices[id];
  const n = clampQty(qty, maxBuy(s, id));
  if (!n || !price) return false;
  addToBag(s, id, n, price);
  s.cash -= n * price;
  tradeOnMarket(s, id, -n);
  return true;
}

/** How the street measures each drug, from what each one goes for: one and many. */
const UNITS: Record<GoodId, [string, string]> = {
  coke: ['kilo of cocaine', 'kilos of cocaine'],
  heroin: ['ounce of heroin', 'ounces of heroin'],
  acid: ['book of acid', 'books of acid'],
  weed: ['pound of weed', 'pounds of weed'],
  speed: ['gram of speed', 'grams of speed'],
  ludes: ['lude', 'ludes'],
};
const amountOf = (id: GoodId, n: number) => `${n} ${UNITS[id][n === 1 ? 0 : 1]}`;

export function sell(s: GameState, id: GoodId, qty: number): boolean {
  const price = sellPrice(s, id);
  const n = clampQty(qty, s.bag[id]);
  if (!n || !price) return false;
  const profit = Math.round(n * (price - s.paid[id]));
  removeFromBag(s, id, n);
  s.cash += n * price;
  book(s, 'sales', profit);
  countSales(s, id, n, n * price);
  // The 30 and 90-day games keep their original wording.
  const line = isEndless(s)
    ? `Sold ${amountOf(id, n)} for ${money(n * price)}, a ${profit >= 0 ? 'profit' : 'loss'} of ${money(Math.abs(profit))}.`
    : `Sold ${n} ${goodById(id).name.toLowerCase()} for ${money(n * price)}, ${profit >= 0 ? 'up' : 'down'} ${money(Math.abs(profit))}.`;
  say(s, line, profit >= 0 ? 'good' : 'bad');
  return true;
}

export function drop(s: GameState, id: GoodId, qty: number): boolean {
  const n = clampQty(qty, s.bag[id]);
  if (!n) return false;
  book(s, 'stolen', -Math.round(n * s.paid[id]));
  removeFromBag(s, id, n);
  return true;
}

export function tossGun(s: GameState): boolean {
  if (!s.guns) return false;
  s.guns--;
  say(s, `You tossed a gun down a storm drain. ${RULES.gunSpace} spaces freed up.`);
  return true;
}
