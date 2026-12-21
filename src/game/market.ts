import { GOODS } from './config/goods';
import { RULES } from './config/rules';
import { say } from './log';
import { between, chance, pick } from './rng';
import type { GameState } from './types';

/** Sets today's prices, with the odd bust or flood. */
export function rollPrices(s: GameState, withNews = true) {
  s.prices = {};
  s.flags = {};
  for (const g of GOODS) if (chance(s, RULES.stockChance)) s.prices[g.id] = between(s, g.min, g.max);
  while (Object.keys(s.prices).length < RULES.minInStock) {
    const g = pick(s, GOODS);
    s.prices[g.id] = between(s, g.min, g.max);
  }
  if (withNews) rollNews(s);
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
