import { companyById, WALL } from '../config/wall';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { clampQty } from '../quantity';
import type { GameState, StockId } from '../types';
import { noteTrade } from './sec';
import { basePrice } from './stocks';

/** How far a trade pushes the price, as a power of e. */
const pushOf = (s: GameState, id: StockId, shares: number) => (shares * basePrice(s, id)) / WALL.liquidity;

/** Money that changes hands to move a price between two points. Buying and selling right back always breaks even at best. */
const moneyBetween = (from: number, to: number) => WALL.liquidity * (Math.exp(to) - Math.exp(from));

/** What a number of shares costs, counting the way your own buying drives the price up. */
export function buyCost(s: GameState, id: StockId, shares: number): number {
  const { push } = s.wall.stocks[id];
  return Math.ceil(moneyBetween(push, push + pushOf(s, id, shares)));
}

export function saleValue(s: GameState, id: StockId, shares: number): number {
  const { push } = s.wall.stocks[id];
  return Math.floor(moneyBetween(push - pushOf(s, id, shares), push));
}

export const isFrozen = (s: GameState) => s.day <= s.wall.frozenUntil;

export function maxShares(s: GameState, id: StockId): number {
  if (isFrozen(s)) return 0;
  const { push } = s.wall.stocks[id];
  const afford = Math.log(s.bank / WALL.liquidity + Math.exp(push)) - push;
  let shares = Math.max(0, Math.floor((Math.min(afford, WALL.pushMax - push) * WALL.liquidity) / basePrice(s, id)));
  if (shares && buyCost(s, id, shares) > s.bank) shares--; // rounding
  return shares;
}

export const maxSell = (s: GameState, id: StockId) => {
  if (isFrozen(s)) return 0;
  const { push, shares } = s.wall.stocks[id];
  return Math.max(0, Math.min(shares, Math.floor(((WALL.pushMax + push) * WALL.liquidity) / basePrice(s, id))));
};

export function buyStock(s: GameState, id: StockId, qty: number): boolean {
  const n = clampQty(qty, maxShares(s, id));
  if (!n) return false;
  const stock = s.wall.stocks[id];
  const cost = buyCost(s, id, n);
  noteTrade(s, id, cost);
  stock.push += pushOf(s, id, n);
  stock.paid = (stock.paid * stock.shares + cost) / (stock.shares + n);
  stock.shares += n;
  s.bank -= cost;
  say(s, `You bought ${n.toLocaleString('en-US')} shares of ${companyById(id).name} for ${money(cost)}.`);
  return true;
}

export function sellStock(s: GameState, id: StockId, qty: number): boolean {
  const n = clampQty(qty, maxSell(s, id));
  if (!n) return false;
  const stock = s.wall.stocks[id];
  const value = saleValue(s, id, n);
  const profit = Math.round(value - n * stock.paid);
  noteTrade(s, id, value);
  stock.push -= pushOf(s, id, n);
  stock.shares -= n;
  if (!stock.shares) stock.paid = 0;
  s.bank += value;
  book(s, 'stocks', profit);
  say(s, `You sold ${n.toLocaleString('en-US')} shares of ${companyById(id).name} for ${money(value)}, ${profit >= 0 ? 'up' : 'down'} ${money(Math.abs(profit))}.`, profit >= 0 ? 'good' : 'bad');
  return true;
}
