import { LAWYER_NAMES, LEGAL } from '../config/legal';
import { RATINGS } from '../config/ratings';
import { money } from '../format';
import { say } from '../log';
import { between, pick } from '../rng';
import type { GameState, Lawyer } from '../types';
import { rollConnections } from './connections';
import { improve } from './growth';
import { points, rollRating } from './ratings';
import { rollProspects } from './talent';

/** One lawyer looks for clients at a time. */
export function rollLawyer(s: GameState) {
  const taken = new Set(s.lawyers.map(l => l.name));
  const skill = rollRating(s);
  s.lawyerCandidate = {
    id: s.nextRunnerId++,
    name: pick(s, LAWYER_NAMES.filter(name => !taken.has(name))),
    type: 'criminal',
    skill,
    ...rollConnections(s),
    ethics: between(s, 1, RATINGS.max),
    ...rollProspects(s, skill),
    wage: Math.round(points(skill) * LEGAL.feePerSkill) + between(s, 0, LEGAL.feeSpread),
  };
}

/** Will pay off a judge or lose some evidence. */
export const isDirty = ({ ethics }: Lawyer) => ethics <= LEGAL.dirtyUpTo;
/** Judges trust them. */
export const isClean = ({ ethics }: Lawyer) => ethics >= LEGAL.cleanFrom;

/** Odds in court, from a base and what each point of skill adds. A clean lawyer does better. */
export const courtOdds = (lawyer: Lawyer, base: number, perSkill: number) =>
  Math.min(LEGAL.topOdds, base + points(lawyer.skill) * perSkill + (isClean(lawyer) ? LEGAL.cleanBonus : 0));

/** Odds of getting somebody off. */
export const lawyerOdds = (lawyer: Lawyer) => courtOdds(lawyer, LEGAL.winBase, LEGAL.winPerSkill);

export const bestLawyer = (s: GameState): Lawyer | undefined => [...s.lawyers].sort((a, b) => lawyerOdds(b) - lawyerOdds(a))[0];
/** The one you picked, or your best if you didn't. */
export const pickLawyer = (s: GameState, id?: number) => (id === undefined ? bestLawyer(s) : s.lawyers.find(l => l.id === id));

/** What they keep of any money they get back for you. Better lawyers keep more. */
export const lawyerCut = ({ skill }: Lawyer, recovered: number) => Math.round(recovered * points(skill) * LEGAL.cutPerSkill);

/** Your best connections, from 0 to 1. */
export const topConnections = (s: GameState) => Math.max(0, ...s.lawyers.map(l => l.connections)) / RATINGS.max;

/** Winning a case makes a lawyer better at it. */
export const wonCase = (s: GameState, lawyer: Lawyer) => improve(s, lawyer, RATINGS.growth.lawyer);

/** Puts the current candidate on retainer. */
export function hireLawyer(s: GameState): boolean {
  const lawyer = s.lawyerCandidate;
  if (!lawyer || s.lawyers.length >= LEGAL.max) return false;
  s.lawyers.push(lawyer);
  s.lawyerCandidate = null;
  say(s, `${lawyer.name} is your lawyer now, for ${money(lawyer.wage)} a day.`, 'good');
  return true;
}

export function fireLawyer(s: GameState, id: number): boolean {
  const lawyer = s.lawyers.find(l => l.id === id);
  if (!lawyer) return false;
  say(s, `You let ${lawyer.name} go.`);
  s.lawyers = s.lawyers.filter(l => l !== lawyer);
  return true;
}
