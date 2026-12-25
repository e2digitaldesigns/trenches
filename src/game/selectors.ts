import { TOWN } from './config/town';
import { bodegaValue } from './town/bodegas';
import { ESTATE } from './config/estate';
import { FUNDRAISERS } from './config/fundraisers';
import { MODES } from './config/modes';
import { placeById } from './config/places';
import { RULES } from './config/rules';
import { FIRE } from './config/trouble';
import { hasPerk } from './perks';
import { stocksValue } from './wall/stocks';
import type { GameState, GoodId, Property } from './types';

export const place = (s: GameState) => placeById(s.at);
export const carried = (s: GameState) => Object.values(s.bag).reduce((a, b) => a + b, 0);
export const stashed = (s: GameState) => Object.values(s.stash).reduce((a, b) => a + b, 0);
export const stashRoom = (s: GameState) => (isEndless(s) ? Math.max(0, s.stashSpace - stashed(s)) : Infinity);
export const room = (s: GameState) => s.space - carried(s) - s.guns * RULES.gunSpace;
/** Product your runners are holding, at what it cost you. */
export const crewStock = (s: GameState) => s.crew.reduce((sum, r) => sum + (r.post ? r.post.stock * r.post.paid : 0), 0);
/** All your product, at what it cost you. */
export const productCost = (s: GameState) => Math.round(crewStock(s) + bodegaValue(s) + (Object.keys(s.bag) as GoodId[]).reduce((sum, id) => sum + s.bag[id] * s.paid[id] + s.stash[id] * s.stashPaid[id], 0));
/** Nobody pays much for a ruin. */
export const resaleValue = (p: Property) => Math.round(p.paid * (p.burned ? FIRE.ruin : ESTATE.resale));
/** What you'd get for all your buildings. */
export const estateValue = (s: GameState) => s.properties.reduce((sum, p) => sum + resaleValue(p), 0);
export const worth = (s: GameState) => s.cash + s.bank + (isEndless(s) ? productCost(s) : 0) + estateValue(s) + stocksValue(s) - s.debt;
export const isEndless = (s: GameState) => s.days === 0;
/** A bulletproof vest raises how much health you can have. */
export const maxHealth = (s: GameState) => (isEndless(s) && s.town.vest ? TOWN.vestHealth : RULES.health);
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
