import { LEGAL } from '../config/legal';
import { between } from '../rng';
import type { GameState, Lawyer, PlaceId, Runner, Talent } from '../types';
import { fillConnections } from './connections';
import { rollRating } from './ratings';
import { DRIVER_HOMES, rollProspects, rollTalent } from './talent';

/** Someone's own dice, so an older save always fills in the same person the same way. */
const diceFor = (id: number) => ({ rng: id * 7919 });

function fill<T extends Talent & { id: number }>(person: T, ability: number, homes?: readonly PlaceId[]): T {
  if (person.home) return person;
  // Someone you already hired doesn't turn up with an old beef one morning.
  return { ...rollTalent(diceFor(person.id), ability, homes), beef: null, ...person };
}

/** Nobody counted good days before, so assume about half of them were. Anyone who could be promoted then still can be. */
const goodDays = (s: GameState, r: Runner): Runner => (r.goodDays === undefined ? { ...r, goodDays: Math.floor(Math.max(0, s.day - r.hiredOn) / 2) } : r);

/** Nobody had to choose between clean and dirty lawyers before, so yours turns out to be neither. */
function fillLawyer(l: Lawyer): Lawyer {
  if (l.type) return l;
  const dice = diceFor(l.id);
  return { ...l, type: 'criminal', connections: rollRating(dice), ethics: between(dice, LEGAL.dirtyUpTo + 1, LEGAL.cleanFrom - 1), ...rollProspects(dice, l.skill) };
}

/** Gives people hired before Smarts, Nerve, Potential, home boroughs and Connections their own. */
export function fillPeople(s: GameState): GameState {
  return fillConnections({
    ...s,
    crew: s.crew.map(r => goodDays(s, fill(r, r.skill))), candidates: s.candidates.map(c => fill(c, c.skill)),
    muscle: s.muscle.map(m => fill(m, m.strength)), muscleCandidates: s.muscleCandidates.map(m => fill(m, m.strength)),
    drivers: s.drivers.map(d => fill(d, d.skill, DRIVER_HOMES)), driverCandidates: s.driverCandidates.map(d => fill(d, d.skill, DRIVER_HOMES)),
    lawyers: s.lawyers.map(fillLawyer), lawyerCandidate: s.lawyerCandidate && fillLawyer(s.lawyerCandidate),
  });
}
