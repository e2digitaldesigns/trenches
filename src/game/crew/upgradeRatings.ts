import { RATINGS } from '../config/ratings';
import type { GameState, Lawyer } from '../types';

/** Ratings used to count from 1 to 5, and runners had an arrest risk instead of smarts. */
interface OldPerson {
  skill?: number;
  strength?: number;
  heat?: number;
  smarts?: number;
}

const toHundred = <T extends object>(person: T): T => {
  const { heat, ...rest } = person as T & OldPerson;
  const old = rest as OldPerson;
  if (old.skill !== undefined) old.skill *= RATINGS.perPoint;
  if (old.strength !== undefined) old.strength *= RATINGS.perPoint;
  // The riskiest people, at 5, were the least smart.
  if (heat !== undefined) old.smarts = RATINGS.max + RATINGS.perPoint - heat * RATINGS.perPoint;
  return rest as T;
};

/** Moves an older save to ratings out of 100. Saves from before some of these jobs existed get empty lists. */
export function upgradeRatings({ ...state }: GameState): GameState {
  const change = state.ratedTo ? null : toHundred;
  const one = <T extends object>(person: T | null | undefined): T | null => (person ? change?.(person) ?? person : null);
  const all = <T extends object>(people: readonly T[] | undefined): T[] => (people ?? []).map(p => change?.(p) ?? p);
  // There used to be room for one lawyer.
  const single = state as { lawyer?: Lawyer | null };
  const lawyers = state.lawyers ?? (single.lawyer ? [single.lawyer] : []);
  delete single.lawyer;
  return {
    ...state, ratedTo: RATINGS.max,
    crew: all(state.crew), candidates: all(state.candidates), muscle: all(state.muscle), muscleCandidates: all(state.muscleCandidates),
    drivers: all(state.drivers), driverCandidates: all(state.driverCandidates),
    lawyers: all(lawyers), lawyerCandidate: one(state.lawyerCandidate), consigliere: one(state.consigliere), consigliereCandidate: one(state.consigliereCandidate),
  };
}
