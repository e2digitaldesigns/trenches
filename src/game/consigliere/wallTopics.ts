import { COMPANIES, companyById, SEC } from '../config/wall';
import { secMood } from '../wall/sec';
import { onWall, stockPrice } from '../wall/stocks';
import { maxShares } from '../wall/trading';
import type { GameState, StockId, Tip } from '../types';
import type { Answers } from './topics';

/** The stock selling furthest below what it's worth, against the one furthest above. */
export function aboutStocks(s: GameState): Answers | null {
  if (!onWall(s)) return null;
  const ratio = (id: StockId) => stockPrice(s, id) / s.wall.stocks[id].fair;
  const options = COMPANIES.map(c => c.id).filter(id => maxShares(s, id) >= 10).sort((a, b) => ratio(a) - ratio(b));
  const worst = options[options.length - 1];
  if (options.length < 2 || ratio(options[0]) > 0.97 || ratio(worst) < 1) return null;
  // A tenth of what you could afford, so the price doesn't run away from you.
  const tip = (id: StockId): Tip => ({ text: `Buy some ${companyById(id).name}. I think it's worth more than people are paying.`, move: { type: 'buyStock', stock: id, qty: Math.ceil(maxShares(s, id) / 10) } });
  return { good: tip(options[0]), bad: tip(worst) };
}

export function aboutSec(s: GameState): Answers | null {
  if (!onWall(s) || s.wall.sec.heat < SEC.visitsAt) return null;
  return {
    good: { text: `The SEC is ${secMood(s.wall.sec.heat).toLowerCase()}. Stay away from any company your paper writes about until they lose interest.` },
    bad: { text: "Don't let the SEC slow you down. They'd need a warrant to find their own office." },
  };
}
