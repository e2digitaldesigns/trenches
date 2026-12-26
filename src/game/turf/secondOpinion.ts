import { RUNNERS } from '../config/turf';
import { PLACES } from '../config/places';
import { rightOdds } from '../consigliere/advise';
import { points } from '../crew/ratings';
import { chance } from '../rng';
import type { Consigliere, GameState, PlaceId, SecondOpinion, Turf } from '../types';

/** Whether he knows somebody in a crew himself. The answer never changes for the same crew unless he gets better, and then he only knows more of them. */
export function hasOwnSource({ id, skill }: Consigliere, place: PlaceId): boolean {
  const dice = { rng: id * 7919 + PLACES.findIndex(p => p.id === place) * 104729 };
  return chance(dice, points(skill) * RUNNERS.ownSource);
}

/** Whether there's anybody for him to check on. */
export const canCheck = (s: GameState, place: PlaceId, turf: Turf) => !!s.consigliere && turf.informant?.talked !== undefined && hasOwnSource(s.consigliere, place);

/** Whether he thinks your informant is telling you what they know. Wrong as often as his other advice. */
export function secondOpinion(s: GameState, place: PlaceId, turf: Turf): SecondOpinion | undefined {
  if (!canCheck(s, place, turf)) return undefined;
  const { name, fed } = turf.informant!;
  return { name, trust: chance(s, rightOdds(s.consigliere!)) ? !fed : !!fed };
}
