import { TURF, rivalAt } from '../config/turf';
import { lieutenant } from '../crew/members';
import { points } from '../crew/ratings';
import type { GameState, PlaceId, Turf } from '../types';

export const newTurf = (): GameState['turf'] => ({
  harlem: fresh('harlem'), park: fresh('park'), midtown: fresh('midtown'), brooklyn: fresh('brooklyn'), coney: fresh('coney'),
});

function fresh(place: PlaceId): Turf {
  return { status: 'quiet', strength: rivalAt(place)!.strength, loyalty: TURF.loyalty.start, price: 'fair', warred: false, jailedUntil: 0, nextHit: 0 };
}

export const turfAt = (s: GameState, place: PlaceId): Turf | undefined => s.turf[place];

/** How strong you are, to compare with a crew. */
export function might(s: GameState): number {
  const { perStrength, perRespect, lieutenant: boss, perGun } = TURF.might;
  return Math.round(s.muscle.reduce((sum, m) => sum + points(m.strength) * perStrength, 0)) + s.respect * perRespect + (lieutenant(s) ? boss : 0) + s.guns * perGun;
}

/** Chance of winning a fight with a crew. */
export const hitOdds = (s: GameState, turf: Turf) => Math.min(TURF.bestOdds, might(s) / (might(s) + turf.strength));

/** How much your runner sells on someone else's corners, compared to normal. */
export function turfSales(s: GameState, place: PlaceId): number {
  switch (turfAt(s, place)?.status) {
    case 'split': return TURF.split;
    case 'war': return TURF.warSales;
    case 'gone':
    case 'joined': return TURF.ownSales;
    default: return 1;
  }
}

/** What the boss takes out of a runner's sales while you pay to work his corners. */
export const tollOn = (s: GameState, place: PlaceId, sales: number) => (turfAt(s, place)?.status === 'paying' ? Math.round(sales * rivalAt(place)!.toll) : 0);

export const peacePrice = (turf: Turf) => Math.ceil(turf.strength * TURF.peacePer / 1000) * 1000;
export const joinPrice = (turf: Turf) => Math.ceil(turf.strength * TURF.joinPer / 1000) * 1000;
/** A crew only joins you if you're at least as strong as they are, and you aren't at war. */
export const canJoin = (s: GameState, turf: Turf) => (turf.status === 'paying' || turf.status === 'split') && might(s) >= turf.strength;
