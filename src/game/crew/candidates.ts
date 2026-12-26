import { CREW, NAMES } from '../config/crew';
import { between, pick } from '../rng';
import type { Candidate, GameState } from '../types';
import { rollConnections } from './connections';
import { points, rollRating } from './ratings';
import { rollTalent } from './talent';

/** Better people cost a bigger percentage, to the nearest half. */
export const shareFor = (skill: number) => Math.round((CREW.shareBase + points(skill) * CREW.sharePerSkill) * 200) / 200;

function newCandidate(s: GameState): Candidate {
  const taken = new Set([...s.crew, ...s.candidates].map(r => r.name));
  const skill = rollRating(s);
  const talent = rollTalent(s, skill);
  return {
    id: s.nextRunnerId++,
    name: pick(s, NAMES.filter(name => !taken.has(name))),
    skill,
    ...talent,
    ...rollConnections(s, talent.home),
    share: shareFor(skill),
    loyalty: between(s, CREW.loyalty.low, CREW.loyalty.high),
  };
}

/** Brings in a new set of people looking for work. */
export function rollCandidates(s: GameState) {
  s.candidates = [];
  while (s.candidates.length < CREW.candidates) s.candidates.push(newCandidate(s));
}
