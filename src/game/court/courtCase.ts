import { COURT } from '../config/court';
import { DIRTY } from '../config/legal';
import { RULES } from '../config/rules';
import { courtOdds, isDirty, wonCase } from '../crew/lawyer';
import { money } from '../format';
import { payOut } from '../funds';
import { say } from '../log';
import { chance } from '../rng';
import type { GameState, Lawyer } from '../types';
import { fineDue } from './fine';

const addStar = (s: GameState) => { s.stars = Math.min(RULES.maxStars, s.stars + 1); };

/** Somebody gave you up. If there's a case already, it gets worse: one more loss on the books, but never the last one. */
export function openCase(s: GameState) {
  if (s.courtCase) {
    s.courtCase.losses = Math.min(COURT.strikes - 1, s.courtCase.losses + 1);
    return;
  }
  s.courtCase = { since: s.day, nextStar: s.day + COURT.heatEvery, nextTry: s.day + COURT.tryEvery, losses: 0, calls: {} };
}

/** A lawyer's odds on one try at your case. */
export const defenseOdds = (lawyer: Lawyer) => courtOdds(lawyer, COURT.winBase, COURT.winPerSkill);

/** Whoever you put on it, or your best. */
export const defender = (s: GameState): Lawyer | undefined =>
  s.lawyers.find(l => l.id === s.courtCase?.lawyer) ?? [...s.lawyers].sort((a, b) => defenseOdds(b) - defenseOdds(a))[0];

export function setDefender(s: GameState, id: number): boolean {
  if (!s.courtCase || defender(s)?.id === id || !s.lawyers.some(l => l.id === id)) return false;
  s.courtCase.lawyer = id;
  return true;
}

function dropped(s: GameState, line: string) {
  s.courtCase = null;
  s.notices.push({ type: 'court', good: true, title: 'The case is over', line });
  say(s, line, 'good');
}

/** Every few days the case brings more heat, and your lawyer gets a try at it. */
export function caseDay(s: GameState) {
  const c = s.courtCase;
  if (!c) return;
  if (s.day >= c.nextStar) {
    c.nextStar = s.day + COURT.heatEvery;
    addStar(s);
    say(s, 'The case against you is all over the precinct. You have one more star.', 'bad');
  }
  if (s.day < c.nextTry) return;
  const lawyer = defender(s);
  if (!lawyer) return; // hire one and they're in court the next day
  c.nextTry = s.day + COURT.tryEvery;
  if (chance(s, defenseOdds(lawyer))) {
    wonCase(s, lawyer);
    dropped(s, `${lawyer.name} beat the case against you. You're in the clear.`);
    return;
  }
  c.losses++;
  const line = `${lawyer.name} lost a round in court. That's ${c.losses} of ${COURT.strikes}.`;
  say(s, line, 'bad');
  if (c.losses >= COURT.strikes) s.pending.push({ type: 'verdict' });
  else s.notices.push({ type: 'court', good: false, title: 'You lost a round', line: `${line} At ${COURT.strikes} you're convicted.` });
}

export const isConvicted = (s: GameState) => s.pending[0]?.type === 'verdict';
/** With nobody to fight it, you can pay your way out whenever you like. */
export const canSettle = (s: GameState) => !!s.courtCase && (!s.lawyers.length || isConvicted(s));

/** Pays the fine and closes the case. */
export function settle(s: GameState): boolean {
  if (!canSettle(s)) return false;
  const convicted = isConvicted(s);
  const fine = fineDue(s);
  if (!payOut(s, fine, 'fines')) return false;
  if (convicted) s.pending.shift();
  s.courtCase = null;
  say(s, `You paid a ${money(fine)} fine, and the case against you is closed.`);
  return true;
}

/** What it costs to have a judge lose the case. */
export const caseJudgePrice = (s: GameState) => Math.min(s.cash + s.bank, Math.ceil(fineDue(s) * DIRTY.judgeFine / 50) * 50);

/** The dirty way out. It always works, unless it comes out later. Returns the lawyer who did it. */
export function buyJudge(s: GameState, id: number): Lawyer | null {
  const lawyer = s.lawyers.find(l => l.id === id);
  if (!s.courtCase || !lawyer || !isDirty(lawyer) || !payOut(s, caseJudgePrice(s), 'law')) return null;
  dropped(s, `${lawyer.name} had lunch with a judge, and the evidence against you got lost in the mail.`);
  return lawyer;
}
