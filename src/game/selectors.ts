import { MODES } from './config/modes';
import { placeById } from './config/places';
import { RULES } from './config/rules';
import type { GameState, GoodId } from './types';

export const place = (s: GameState) => placeById(s.at);
export const carried = (s: GameState) => Object.values(s.bag).reduce((a, b) => a + b, 0);
export const stashed = (s: GameState) => Object.values(s.stash).reduce((a, b) => a + b, 0);
export const room = (s: GameState) => s.space - carried(s) - s.guns * RULES.gunSpace;
export const worth = (s: GameState) => s.cash + s.bank - s.debt;
export const isEndless = (s: GameState) => s.days === 0;
export const isLastDay = (s: GameState) => !isEndless(s) && s.day >= s.days;
export const rank = (s: GameState) => MODES[s.days].ranks.find(r => worth(s) >= r.from)!.name;

export function maxBuy(s: GameState, id: GoodId): number {
  const price = s.prices[id];
  return price ? Math.max(0, Math.min(room(s), Math.floor(s.cash / price))) : 0;
}
