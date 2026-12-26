import { TERMS, type Ask } from '../config/sitDowns';
import { SUPPLY, supplierOf } from '../config/suppliers';
import { rivalAt } from '../config/turf';
import { money, percent } from '../format';
import { book } from '../ledger';
import { lower } from '../suppliers/deal';
import { peacePrice } from '../turf/turf';
import type { GameState, GoodId, PlaceId, SitDownWho } from '../types';
import { isSupplier } from './people';

/** The best they'd give, or meeting halfway. */
export type Size = 'full' | 'half';

/** What peace costs through your consigliere. Everything else they get you is free. */
export function sitDownPrice(s: GameState, who: SitDownWho, ask: Ask, size: Size): number {
  if (ask !== 'peace') return 0;
  if (!isSupplier(who)) return Math.round(peacePrice(s.turf[who]!) * TERMS.bossPeace[size]);
  return Math.round((s.supplies[who]?.war?.fee ?? 0) / SUPPLY.peaceMarkup * TERMS.supplierPeace[size]);
}

/** Asking for a split halfway gets you a smaller cut instead. */
const settled = (ask: Ask, size: Size): Ask => (ask === 'split' && size === 'half' ? 'cut' : ask);

/** What's on the table, to follow "They'll". */
export function offerLine(s: GameState, who: SitDownWho, ask: Ask, size: Size): string {
  switch (settled(ask, size)) {
    case 'peace': return `end the war for ${money(sitDownPrice(s, who, ask, size))}`;
    case 'cut': return `take ${percent(TERMS.cut[size])} less than their usual cut for ${TERMS.cut.days} days`;
    case 'split': return 'split the corners with you for good, on better terms than usual';
    case 'join': return `come work for you for ${percent(TERMS.join[size])} less, if you do it in the next ${TERMS.join.days} days`;
    case 'price': return `take ${percent(TERMS.price[size])} off everything you order for ${TERMS.price.days} days`;
    case 'time': return `give you ${TERMS.time[size]} more days to buy what you promised`;
    case 'chance': return size === 'full' ? 'deal with you again right away' : `deal with you again on day ${sooner(s, who as GoodId, size)}`;
  }
}

const sooner = (s: GameState, good: GoodId, size: Size) => {
  const { awayUntil } = s.supplies[good]!;
  return awayUntil - Math.floor((awayUntil - s.day) * TERMS.chance[size]);
};

/** Puts the deal in place and returns what happened, for the log. Returns null if you can't pay. */
export function takeTerms(s: GameState, who: SitDownWho, ask: Ask, size: Size): string | null {
  const price = sitDownPrice(s, who, ask, size);
  if (s.cash < price) return null;
  const line = isSupplier(who) ? supplierTerms(s, who, ask, size) : bossTerms(s, who, settled(ask, size), size);
  s.cash -= price;
  if (price) book(s, isSupplier(who) ? 'suppliers' : 'turf', -price);
  return price ? `You paid ${money(price)}, and ${line}` : line;
}

function bossTerms(s: GameState, place: PlaceId, ask: Ask, size: Size): string {
  const turf = s.turf[place]!;
  const { boss, crew } = rivalAt(place)!;
  switch (ask) {
    case 'peace':
      turf.status = 'paying';
      return `the war with ${crew} is over. ${boss} still gets the usual cut.`;
    case 'cut':
      turf.cutDeal = { off: TERMS.cut[size], until: s.day + TERMS.cut.days };
      return `${boss} takes ${percent(TERMS.cut[size])} less than the usual cut through day ${turf.cutDeal.until}.`;
    case 'split':
      Object.assign(turf, { status: 'split', easySplit: true, cutDeal: undefined });
      return `${boss} splits the corners with you now, on better terms than usual.`;
    default:
      turf.joinDeal = { off: TERMS.join[size], until: s.day + TERMS.join.days };
      return `${boss} will work for you for ${percent(TERMS.join[size])} less, through day ${turf.joinDeal.until}.`;
  }
}

function supplierTerms(s: GameState, good: GoodId, ask: Ask, size: Size): string {
  const supply = s.supplies[good]!;
  const { contact, name } = supplierOf(good);
  switch (ask) {
    case 'peace':
      Object.assign(supply, { war: null, deal: null, awayUntil: s.day });
      return `the war with ${lower(name)} is over. ${contact} will deal with you again.`;
    case 'price':
      supply.deal!.discount = { off: TERMS.price[size], until: s.day + TERMS.price.days };
      return `${contact} takes ${percent(TERMS.price[size])} off everything you order through day ${supply.deal!.discount.until}.`;
    case 'time':
      // The month may have ended while they were talking.
      Object.assign(supply.deal!, { endsOn: Math.max(supply.deal!.endsOn, s.day) + TERMS.time[size], stretched: true });
      return `${contact} gives you until day ${supply.deal!.endsOn} to buy what you promised.`;
    default:
      supply.awayUntil = sooner(s, good, size);
      return size === 'full' ? `${contact} will deal with you again.` : `${contact} will deal with you again on day ${supply.awayUntil}.`;
  }
}
