import { ESTATE } from './config/estate';
import { FUNDRAISERS } from './config/fundraisers';
import { MODES } from './config/modes';
import { placeById } from './config/places';
import { RULES } from './config/rules';
import { hasPerk } from './perks';
import type { GameState, GoodId } from './types';

export const place = (s: GameState) => placeById(s.at);
export const carried = (s: GameState) => Object.values(s.bag).reduce((a, b) => a + b, 0);
export const stashed = (s: GameState) => Object.values(s.stash).reduce((a, b) => a + b, 0);
export const stashRoom = (s: GameState) => (isEndless(s) ? Math.max(0, s.stashSpace - stashed(s)) : Infinity);
export const room = (s: GameState) => s.space - carried(s) - s.guns * RULES.gunSpace;
/** Your money that runners are working with. */
export const crewMoney = (s: GameState) => s.crew.reduce((sum, r) => sum + (r.post?.budget ?? 0), 0);
/** What you'd get for all your buildings. */
export const estateValue = (s: GameState) => s.properties.reduce((sum, p) => sum + Math.round(p.paid * ESTATE.resale), 0);
export const worth = (s: GameState) => s.cash + s.bank + crewMoney(s) + estateValue(s) - s.debt;
export const isEndless = (s: GameState) => s.days === 0;
export const isLastDay = (s: GameState) => !isEndless(s) && s.day >= s.days;
export const rank = (s: GameState) => MODES[s.days].ranks.find(r => worth(s) >= r.from)!.name;

/** What you get for one here today. */
export function sellPrice(s: GameState, id: GoodId): number | undefined {
  const price = s.prices[id];
  return price && hasPerk(s, 'party') ? Math.round(price * FUNDRAISERS.partyPrices) : price;
}

export function maxBuy(s: GameState, id: GoodId): number {
  const price = s.prices[id];
  return price ? Math.max(0, Math.min(room(s), Math.floor(s.cash / price))) : 0;
}
