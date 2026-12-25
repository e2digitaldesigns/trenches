import { GOODS, type Good } from './config/goods';
import { MARKET } from './config/marketEvents';
import { RULES } from './config/rules';
import { say } from './log';
import { between, chance, pick } from './rng';
import { isEndless } from './selectors';
import { moveMarket, priceLevel, supplyOf } from './supplyDemand';
import type { GameState } from './types';

/** Sets today's prices, with the odd bust or flood. */
export function rollPrices(s: GameState, withNews = true) {
  s.prices = {};
  s.flags = {};
  if (isEndless(s)) {
    rollStreet(s, withNews);
    notePrices(s);
    return;
  }
  for (const g of GOODS) if (chance(s, RULES.stockChance)) s.prices[g.id] = between(s, g.min, g.max);
  while (Object.keys(s.prices).length < RULES.minInStock) {
    const g = pick(s, GOODS);
    s.prices[g.id] = between(s, g.min, g.max);
  }
  if (withNews) rollNews(s);
}

/** Endless prices follow supply and demand, with the usual daily swings on top. */
function rollStreet(s: GameState, withNews: boolean) {
  if (withNews) moveMarket(s);
  const price = ({ id, min, max }: Good) => {
    const level = priceLevel(s, id);
    s.prices[id] = Math.max(1, Math.round(between(s, min, max) * level));
    if (level > MARKET.flagAbove) s.flags[id] = 'spike';
    else if (level < MARKET.flagBelow) s.flags[id] = 'crash';
  };
  // Shortages mean fewer people have any.
  for (const g of GOODS) if (chance(s, RULES.stockChance * Math.min(1, Math.sqrt(supplyOf(s, g.id))))) price(g);
  while (Object.keys(s.prices).length < RULES.minInStock) price(pick(s, GOODS));
}

/** How many prices to keep for each drug. */
const KEEP = 90;

/** Writes down what everything cost today, so you can follow the trend. */
function notePrices(s: GameState) {
  const log = { ...s.priceLog };
  for (const g of GOODS) {
    const price = s.prices[g.id];
    if (!price) continue;
    log[g.id] = [...(log[g.id] ?? []).filter(p => p.day !== s.day), { day: s.day, at: s.at, price }].slice(-KEEP);
  }
  s.priceLog = log;
}

function rollNews(s: GameState) {
  for (const g of GOODS) {
    if (g.spike && chance(s, RULES.spikeChance)) {
      s.prices[g.id] = between(s, g.min, g.max) * between(s, 3, 5);
      s.flags[g.id] = 'spike';
      say(s, g.spike, 'good');
    } else if (g.crash && chance(s, RULES.crashChance)) {
      s.prices[g.id] = Math.max(1, Math.round(between(s, g.min, g.max) / between(s, 4, 6)));
      s.flags[g.id] = 'crash';
      say(s, g.crash, 'good');
    }
  }
}
