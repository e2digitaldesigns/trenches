import { RATINGS } from '../config/ratings';
import { RUNNERS } from '../config/turf';
import { PLACES } from '../config/places';
import { rightOdds } from '../consigliere/advise';
import { chance } from '../rng';
import type { Consigliere, GameState, PlaceId, SecondOpinion, Turf } from '../types';

/** Whether he knows somebody in a crew himself. The better his connections, the more crews. The answer never changes for the same crew. */
export function hasOwnSource({ id, connections, knows }: Consigliere, place: PlaceId): boolean {
  if (knows?.place === place) return true;
  const dice = { rng: id * 7919 + PLACES.findIndex(p => p.id === place) * 104729 };
  return chance(dice, connections / RATINGS.max * RUNNERS.ownSource);
}

/** Whether there's anybody for him to check on. Somebody he put you on to himself doesn't count. */
export function canCheck({ consigliere }: GameState, place: PlaceId, { informant }: Turf): boolean {
  return !!consigliere && informant?.talked !== undefined && informant.through !== consigliere.id && hasOwnSource(consigliere, place);
}

/** Whether he thinks your informant is telling you what they know. Wrong as often as his other advice. */
export function secondOpinion(s: GameState, place: PlaceId, turf: Turf): SecondOpinion | undefined {
  if (!canCheck(s, place, turf)) return undefined;
  const { name, fed } = turf.informant!;
  return { name, trust: chance(s, rightOdds(s.consigliere!)) ? !fed : !!fed };
}
