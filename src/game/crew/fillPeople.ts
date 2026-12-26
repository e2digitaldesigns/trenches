import type { GameState, PlaceId, Runner, Talent } from '../types';
import { DRIVER_HOMES, rollTalent } from './talent';

/** Someone's own dice, so an older save always fills in the same person the same way. */
const diceFor = (id: number) => ({ rng: id * 7919 });

function fill<T extends Talent & { id: number }>(person: T, ability: number, homes?: readonly PlaceId[]): T {
  if (person.home) return person;
  // Someone you already hired doesn't turn up with an old beef one morning.
  return { ...rollTalent(diceFor(person.id), ability, homes), beef: null, ...person };
}

/** Nobody counted good days before, so assume about half of them were. Anyone who could be promoted then still can be. */
const goodDays = (s: GameState, r: Runner): Runner => (r.goodDays === undefined ? { ...r, goodDays: Math.floor(Math.max(0, s.day - r.hiredOn) / 2) } : r);

/** Gives people hired before Smarts, Nerve, Potential and home boroughs their own. */
export function fillPeople(s: GameState): GameState {
  return {
    ...s,
    crew: s.crew.map(r => goodDays(s, fill(r, r.skill))), candidates: s.candidates.map(c => fill(c, c.skill)),
    muscle: s.muscle.map(m => fill(m, m.strength)), muscleCandidates: s.muscleCandidates.map(m => fill(m, m.strength)),
    drivers: s.drivers.map(d => fill(d, d.skill, DRIVER_HOMES)), driverCandidates: s.driverCandidates.map(d => fill(d, d.skill, DRIVER_HOMES)),
  };
}
