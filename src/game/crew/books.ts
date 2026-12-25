import { CREW } from '../config/crew';
import { RESPECT } from '../config/respect';
import { RULES } from '../config/rules';
import { passDay } from '../day';
import { isBoss } from '../estate/properties';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect, scareThieves } from '../respect';
import type { GameState, Theft } from '../types';
import { changeLoyalty, clearReports, findRunner, removeRunner } from './members';

/** Spends a day going over one person's books. Honest people don't like it. */
export function checkBooks(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r) return false;
  const missing = r.skimmed;
  if (missing) s.pending.push({ type: 'theft', runner: id, amount: missing });
  else {
    changeLoyalty(r, CREW.loyalty.insulted);
    s.notices.push({ type: 'booksClean', name: r.name });
  }
  clearReports(r); // the old numbers are explained now, so start fresh
  passDay(s, { news: `You spent the day going over ${r.name}'s books.`, idleRunner: id, inOffice: isBoss(s) });
  say(s, missing ? `${money(missing)} is missing from ${r.name}'s books.` : `${r.name}'s books are clean. They didn't like being checked.`, missing ? 'bad' : '');
  return true;
}

export type TheftChoice = 'forgive' | 'fire' | 'example' | 'roughUp';

export function answerTheft(s: GameState, { runner, amount }: Theft, choice: TheftChoice): boolean {
  s.pending.shift();
  const r = findRunner(s, runner);
  if (!r) return true;
  r.skimmed = 0;
  if (choice === 'forgive') {
    changeLoyalty(r, CREW.loyalty.forgiven);
    say(s, `You let ${r.name} keep the job. They owe you one.`);
    return true;
  }
  const share = choice === 'fire' ? CREW.recovered : 1;
  const back = Math.round(amount * share);
  s.cash += back;
  book(s, 'stolen', back);
  removeRunner(s, r);
  if (choice === 'fire') {
    say(s, `You fired ${r.name} and got ${money(back)} back.`);
    return true;
  }
  // Everyone hears about the other two. The rougher it gets, the longer they remember, and the more the cops care.
  const rough = choice === 'roughUp';
  const days = rough ? CREW.roughUp.scaredDays : RESPECT.scaredDays;
  scareThieves(s, days);
  changeRespect(s, 1, 'all');
  s.record.examples++;
  s.stars = Math.min(RULES.maxStars, s.stars + (rough ? CREW.roughUp.stars : 1));
  for (const other of s.crew) changeLoyalty(other, CREW.loyalty.example);
  say(s, `You ${rough ? `roughed up ${r.name}, threw them off the crew` : `ran ${r.name} out of town`} and got all ${money(back)} back. Nobody will try to steal from you for ${days} days, but the cops heard about it too.`);
  return true;
}
