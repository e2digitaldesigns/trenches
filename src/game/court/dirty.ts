import { DIRTY } from '../config/legal';
import { RATINGS } from '../config/ratings';
import { RULES } from '../config/rules';
import { lawyerOdds, pickLawyer, wonCase } from '../crew/lawyer';
import { money } from '../format';
import { payOut } from '../funds';
import { say } from '../log';
import { chance } from '../rng';
import type { GameState, Lawyer, LawyerCaught } from '../types';
import { openCase } from './courtCase';

/** Chance a dirty job comes out. The right friends can hide it. */
export const caughtChance = ({ connections }: Lawyer) => DIRTY.caught * (1 - DIRTY.hides * connections / RATINGS.max);

export const judgePrice = (amount: number, share: number) => Math.ceil(amount * share / 50) * 50;

/** After a dirty job. If it came out he's in jail, and you have to decide what to do about him. */
export function mayGetCaught(s: GameState, lawyer: Lawyer) {
  if (!chance(s, caughtChance(lawyer))) return;
  s.lawyers = s.lawyers.filter(l => l !== lawyer);
  if (s.courtCase?.lawyer === lawyer.id) delete s.courtCase.lawyer;
  s.stars = Math.min(RULES.maxStars, s.stars + DIRTY.stars);
  s.pending.unshift({ type: 'lawyerCaught', lawyer });
  say(s, `It came out that ${lawyer.name} paid off a judge for you. The cops have ${lawyer.name}, and a lot of questions.`, 'bad');
}

/** What another lawyer wants to defend him, and what he wants to take the fall. */
export const sendFee = ({ wage }: Lawyer) => wage * DIRTY.sendDays;
export const fallFee = ({ wage }: Lawyer) => wage * DIRTY.fallDays;

export type CaughtLawyerChoice = 'cutLoose' | 'send' | 'fall';

export function answerLawyerCaught(s: GameState, { lawyer }: LawyerCaught, choice: CaughtLawyerChoice, senderId?: number): boolean {
  const { name } = lawyer;
  if (choice === 'cutLoose') {
    s.pending.shift();
    say(s, `You never heard of ${name}. That's what you told everybody, including ${name}.`);
    mayFlip(s, lawyer, DIRTY.flips.cutLoose);
    return true;
  }
  if (choice === 'fall') {
    if (!payOut(s, fallFee(lawyer), 'law')) return false;
    s.pending.shift();
    say(s, `You paid ${name} ${money(fallFee(lawyer))} to take the fall.`);
    mayFlip(s, lawyer, DIRTY.flips.fall);
    return true;
  }
  const sender = pickLawyer(s, senderId);
  if (!sender || !payOut(s, sendFee(sender), 'law')) return false;
  s.pending.shift();
  if (chance(s, lawyerOdds(sender))) {
    wonCase(s, sender);
    s.lawyers.push(lawyer);
    court(s, true, `${name} is out`, `${sender.name} got ${name} off. ${name} is back at work, and won't forget what you did.`);
    return true;
  }
  say(s, `${sender.name} couldn't get ${name} off.`, 'bad');
  mayFlip(s, lawyer, DIRTY.flips.lost);
  return true;
}

function mayFlip(s: GameState, { name }: Lawyer, odds: number) {
  if (!chance(s, odds)) {
    court(s, true, `${name} kept quiet`, `${name} went away and never said your name.`);
    return;
  }
  const already = s.courtCase !== null;
  openCase(s);
  court(s, false, `${name} flipped`, already
    ? `${name} told the cops everything. They already had a case against you, and now it's stronger.`
    : `${name} told the cops everything, and now there's a case against you. Your heat goes up until it's settled. You'll find it under Action.`);
}

function court(s: GameState, good: boolean, title: string, line: string) {
  s.notices.push({ type: 'court', good, title, line });
  say(s, line, good ? 'good' : 'bad');
}
