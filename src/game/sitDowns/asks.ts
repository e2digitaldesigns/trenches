import type { Ask } from '../config/sitDowns';
import { supplierOf } from '../config/suppliers';
import { rivalAt } from '../config/turf';
import { stillDue } from '../suppliers/deal';
import type { GameState, GoodId, PlaceId, SitDownWho } from '../types';
import { isSupplier } from './people';

/** What there is to talk about with someone right now. Empty when there's no business between you. */
export const asksOf = (s: GameState, who: SitDownWho): Ask[] => (isSupplier(who) ? supplierAsks(s, who) : bossAsks(s, who));

function bossAsks(s: GameState, place: PlaceId): Ask[] {
  const turf = s.turf[place];
  switch (turf?.status) {
    case 'war': return ['peace'];
    case 'paying': return [...(turf.cutDeal ? [] : ['cut' as const]), ...(rivalAt(place)!.splits ? ['split' as const] : [])];
    case 'split': return turf.joinDeal ? [] : ['join'];
    default: return [];
  }
}

function supplierAsks(s: GameState, good: GoodId): Ask[] {
  const supply = s.supplies[good];
  if (!supply || supplierOf(good).shameful) return [];
  const { war, deal, awayUntil } = supply;
  if (war) return ['peace'];
  if (!deal) return s.day < awayUntil ? ['chance'] : [];
  // They only stretch a month once, or you could put it off forever.
  return [...(deal.discount ? [] : ['price' as const]), ...(stillDue(deal) && !deal.stretched ? ['time' as const] : [])];
}
