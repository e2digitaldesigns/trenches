import { CREW } from '../config/crew';
import { RESPECT } from '../config/respect';
import { RULES } from '../config/rules';
import { passDay } from '../day';
import { isBoss } from '../estate/properties';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect, scareThieves } from '../respect';
import type { GameState, Runner, Theft } from '../types';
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

/** They stay on the crew, but they're in no shape to work for a while, and they won't forget it. */
function roughUp(s: GameState, r: Runner, back: number) {
  const { laidUp, scaredDays, stars } = CREW.roughUp;
  r.laidUpUntil = s.day + laidUp;
  changeLoyalty(r, CREW.loyalty.roughedUp);
  scareThieves(s, scaredDays);
  changeRespect(s, 1);
  s.stars = Math.min(RULES.maxStars, s.stars + stars);
  say(s, `You roughed up ${r.name} and got all ${money(back)} back. They can't work for ${laidUp} days, and nobody will try to steal from you for ${scaredDays}. The cops heard all about it.`);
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
  if (choice === 'roughUp') {
    roughUp(s, r, back);
    return true;
  }
  removeRunner(s, r);
  if (choice === 'fire') {
    say(s, `You fired ${r.name} and got ${money(back)} back.`);
    return true;
  }
  scareThieves(s);
  changeRespect(s, 1);
  s.record.examples++;
  s.stars = Math.min(RULES.maxStars, s.stars + 1);
  for (const other of s.crew) changeLoyalty(other, CREW.loyalty.example);
  say(s, `You ran ${r.name} out of town and got all ${money(back)} back. Nobody will try to steal from you for ${RESPECT.scaredDays} days, but the cops heard about it too.`);
  return true;
}
