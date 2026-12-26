import { LAWYER_NAMES, LEGAL } from '../config/legal';
import { money } from '../format';
import { say } from '../log';
import { between, pick } from '../rng';
import type { GameState, Lawyer } from '../types';
import { points, rollRating } from './ratings';

/** One lawyer looks for clients at a time. */
export function rollLawyer(s: GameState) {
  const skill = rollRating(s);
  s.lawyerCandidate = {
    id: s.nextRunnerId++,
    name: pick(s, LAWYER_NAMES.filter(name => name !== s.lawyer?.name)),
    skill,
    wage: Math.round(points(skill) * LEGAL.feePerSkill) + between(s, 0, LEGAL.feeSpread),
  };
}

export const lawyerOdds = ({ skill }: Lawyer) => LEGAL.winBase + points(skill) * LEGAL.winPerSkill;

/** What they keep of any money they get back for you. Better lawyers keep more. */
export const lawyerCut = ({ skill }: Lawyer, recovered: number) => Math.round(recovered * points(skill) * LEGAL.cutPerSkill);

/** Puts the current candidate on retainer, in place of anyone you already have. */
export function hireLawyer(s: GameState): boolean {
  const lawyer = s.lawyerCandidate;
  if (!lawyer) return false;
  s.lawyer = lawyer;
  s.lawyerCandidate = null;
  say(s, `${lawyer.name} is your lawyer now, for ${money(lawyer.wage)} a day.`, 'good');
  return true;
}

export function fireLawyer(s: GameState): boolean {
  if (!s.lawyer) return false;
  say(s, `You let ${s.lawyer.name} go.`);
  s.lawyer = null;
  return true;
}
