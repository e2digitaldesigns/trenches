import { TURF, rivalAt } from '../config/turf';
import { guardsAround } from '../crew/muscle';
import type { GameState, Guard, PlaceId, Turf } from '../types';
import { might } from './might';

export const newTurf = (): GameState['turf'] => ({
  harlem: fresh('harlem'), park: fresh('park'), midtown: fresh('midtown'), brooklyn: fresh('brooklyn'), coney: fresh('coney'),
});

function fresh(place: PlaceId): Turf {
  return { status: 'quiet', strength: rivalAt(place)!.strength, loyalty: TURF.loyalty.start, price: 'fair', warred: false, jailedUntil: 0, nextHit: 0 };
}

export const turfAt = (s: GameState, place: PlaceId): Turf | undefined => s.turf[place];

/** What you'd be up against, with anyone their supplier sent. */
export const crewMight = ({ status, strength, help = 0 }: Turf) => strength + (status === 'war' ? help : 0);

/** Chance of winning a fight with a crew. Only the guards you send count. */
export function hitOdds(s: GameState, turf: Turf, guards: readonly Guard[] = guardsAround(s)): number {
  const yours = might(s, guards);
  return Math.min(TURF.bestOdds, yours / Math.max(1, yours + crewMight(turf)));
}

/** Chance a crew at war comes after you on any day, outside their own borough. */
export const reachOdds = (place: PlaceId, turf: Turf) => (TURF.reach.base + crewMight(turf) * TURF.reach.perStrength) * rivalAt(place)!.temper;

/** How much your runner sells on someone else's corners, compared to normal. */
export function turfSales(s: GameState, place: PlaceId): number {
  switch (turfAt(s, place)?.status) {
    case 'split': return turfAt(s, place)?.easySplit ? TURF.easySplit : TURF.split;
    case 'war': return TURF.warSales;
    case 'gone':
    case 'joined': return TURF.ownSales;
    default: return 1;
  }
}

/** The boss's share of your sales, less anything your consigliere talked them out of. */
export const cutOf = (place: PlaceId, { cutDeal }: Turf) => rivalAt(place)!.toll * (1 - (cutDeal?.off ?? 0));

/** What the boss takes out of a runner's sales while you pay to work his corners. */
export const tollOn = (s: GameState, place: PlaceId, sales: number) => {
  const turf = turfAt(s, place);
  return turf?.status === 'paying' ? Math.round(sales * cutOf(place, turf)) : 0;
};

export const peacePrice = (turf: Turf) => Math.ceil(turf.strength * TURF.peacePer / 1000) * 1000;
export const joinPrice = (turf: Turf) => Math.round(Math.ceil(turf.strength * TURF.joinPer / 1000) * 1000 * (1 - (turf.joinDeal?.off ?? 0)));
/** A crew only joins you if you're at least as strong as they are, and you aren't at war. */
export const canJoin = (s: GameState, turf: Turf) => (turf.status === 'paying' || turf.status === 'split') && might(s) >= turf.strength;
