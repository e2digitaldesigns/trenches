import { BEEF } from '../config/home';
import { turfAt } from '../turf/turf';
import { streetMight } from '../turf/might';
import type { GameState, PlaceId, Talent } from '../types';
import { guardPlace } from './muscle';
import { points } from './ratings';

/** How strong you are in one borough. Respect already keeps robbers away by itself, so it isn't counted again here. */
const strengthIn = (s: GameState, place: PlaceId) =>
  streetMight(s) + s.muscle.filter(m => guardPlace(s, m) === place).reduce((sum, m) => sum + points(m.strength) * BEEF.perGuardThere, 0);

/** How much riskier an old beef makes a borough. Nobody picks a fight he can't win. */
export function beefExtra(s: GameState, place: PlaceId, theirs = turfAt(s, place)?.strength): number {
  const turf = turfAt(s, place);
  const [weak, even, strong] = BEEF.extra;
  if (!turf || !theirs || turf.status === 'gone' || turf.status === 'joined') return strong.risk;
  const ratio = strengthIn(s, place) / theirs;
  const between = (a: typeof weak | typeof even, b: typeof even | typeof strong) => a.risk + (b.risk - a.risk) * (ratio - a.ratio) / (b.ratio - a.ratio);
  if (ratio <= weak.ratio) return weak.risk;
  if (ratio >= strong.ratio) return strong.risk;
  return ratio < even.ratio ? between(weak, even) : between(even, strong);
}

/** Multiplies the chance that somebody comes after these people in a borough. One beef is enough. */
export const beefRisk = (s: GameState, people: readonly Talent[], place: PlaceId) => (people.some(p => p.beef === place) ? 1 + beefExtra(s, place) : 1);
