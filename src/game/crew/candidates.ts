import { CREW, NAMES } from '../config/crew';
import { between, pick } from '../rng';
import type { Candidate, GameState } from '../types';

/** Better people cost a bigger percentage. */
export const shareFor = (skill: number) => CREW.shareBase + skill * CREW.sharePerSkill;

function newCandidate(s: GameState): Candidate {
  const taken = new Set([...s.crew, ...s.candidates].map(r => r.name));
  const skill = between(s, 1, 5);
  return {
    id: s.nextRunnerId++,
    name: pick(s, NAMES.filter(name => !taken.has(name))),
    skill,
    heat: between(s, 1, 5),
    share: shareFor(skill),
    loyalty: between(s, CREW.loyalty.low, CREW.loyalty.high),
  };
}

/** Brings in a new set of people looking for work. */
export function rollCandidates(s: GameState) {
  s.candidates = [];
  while (s.candidates.length < CREW.candidates) s.candidates.push(newCandidate(s));
}
