import { GOODS } from '../config/goods';
import { usualPrice } from '../config/suppliers';
import { money } from '../format';
import { maxBuy, sellPrice } from '../selectors';
import type { GameState, GoodId, Tip } from '../types';
import type { Answers } from './topics';

const nameOf = (id: GoodId) => GOODS.find(g => g.id === id)!.name.toLowerCase();

/** The best buy here, against the worst. */
export function aboutBuying(s: GameState): Answers | null {
  const value = (id: GoodId) => (usualPrice(id) - (s.prices[id] ?? 0)) * maxBuy(s, id);
  const options = GOODS.map(g => g.id).filter(id => maxBuy(s, id) > 0).sort((a, b) => value(b) - value(a));
  const [best] = options;
  const worst = options[options.length - 1];
  if (!best || value(best) <= 0 || value(worst) >= 0) return null;
  const tip = (id: GoodId): Tip => ({
    text: `Buy ${nameOf(id)} while you're here. At ${money(s.prices[id]!)}, I think you can sell it for more somewhere else.`,
    move: { type: 'buy', good: id, qty: maxBuy(s, id) },
  });
  return { good: tip(best), bad: tip(worst) };
}

/** Whether to sell the most valuable thing in your coat today. */
export function aboutSelling(s: GameState): Answers | null {
  const [id] = GOODS.map(g => g.id).filter(g => s.bag[g] && s.prices[g]).sort((a, b) => s.bag[b] * usualPrice(b) - s.bag[a] * usualPrice(a));
  if (!id) return null;
  const price = sellPrice(s, id)!;
  const sell: Tip = { text: `Sell your ${nameOf(id)} here. I don't think you'll do better than ${money(price)}.`, move: { type: 'sell', good: id, qty: s.bag[id] } };
  const hold: Tip = { text: `Hold on to your ${nameOf(id)}. I think you can do better than ${money(price)}.` };
  return price >= usualPrice(id) ? { good: sell, bad: hold } : { good: hold, bad: sell };
}
