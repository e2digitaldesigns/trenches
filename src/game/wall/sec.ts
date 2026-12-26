import { companyById, SEC } from '../config/wall';
import { courtOdds, pickLawyer, wonCase } from '../crew/lawyer';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance } from '../rng';
import type { GameState, Lawyer, SecVisit, StockId } from '../types';
import { stocksValue } from './stocks';

const inPair = (a: StockId, b: StockId) => a === b || companyById(a).rival === b;

const warm = (s: GameState, by: number) => { s.wall.sec.heat = Math.max(0, Math.min(100, s.wall.sec.heat + by)); };
/** Bigger trades look worse, but only up to a point. */
const suspicion = (value: number, perMillion: number) => Math.min(SEC.mostAtOnce, (value / 1e6) * perMillion);

export function secMood(heat: number): string {
  if (heat < 15) return 'Quiet';
  if (heat < SEC.visitsAt) return 'Curious';
  if (heat < 70) return 'Digging';
  return 'Closing in';
}

/** Remembers a trade, and notices if it happened at a very lucky time. */
export function noteTrade(s: GameState, stock: StockId, value: number) {
  const { story, tip } = s.wall;
  s.wall.trades.push({ stock, value, day: s.day });
  if (story && inPair(story.stock, stock)) warm(s, suspicion(value, SEC.during));
  if (tip && inPair(tip.stock, stock)) warm(s, suspicion(value, SEC.tip));
}

/** Runs when your paper prints something. Anything you traded in those companies lately looks like you knew. */
export function noteStory(s: GameState, stock: StockId, share = 1) {
  const value = s.wall.trades.filter(t => inPair(stock, t.stock) && s.day - t.day <= SEC.lookBack).reduce((sum, t) => sum + t.value, 0);
  warm(s, suspicion(value, SEC.before) * share);
}

/** Returns true if the investigator came by. */
export function secDay(s: GameState): boolean {
  const { sec } = s.wall;
  s.wall.trades = s.wall.trades.filter(t => s.day - t.day <= SEC.lookBack);
  warm(s, -SEC.cools);
  if (s.day < sec.nextVisit || !chance(s, Math.max(0, sec.heat - SEC.visitsAt) * SEC.visitPerPoint)) return false;
  sec.nextVisit = s.day + SEC.gap;
  const fine = Math.round(SEC.fineBase + (s.bank + stocksValue(s)) * SEC.fineShare * (sec.heat / 100));
  s.pending.push({ type: 'sec', fine, first: !sec.met });
  sec.met = true;
  return true;
}

export type SecChoice = 'pay' | 'lawyer' | 'refuse';

export const secLawyerOdds = (lawyer: Lawyer) => courtOdds(lawyer, SEC.lawyerBase, SEC.lawyerPerSkill);

function payFine(s: GameState, amount: number) {
  const paid = Math.min(s.bank, amount);
  s.bank -= paid;
  book(s, 'fines', -paid);
  return paid;
}

export function answerSec(s: GameState, { fine }: SecVisit, choice: SecChoice, lawyerId?: number): boolean {
  const lawyer = pickLawyer(s, lawyerId);
  if ((choice === 'pay' && s.bank < fine) || (choice === 'lawyer' && !lawyer)) return false;
  s.pending.shift();
  if (choice === 'pay') {
    payFine(s, fine);
    warm(s, -SEC.paidCools);
    say(s, `You paid the SEC ${money(fine)} and admitted nothing.`);
  } else if (choice === 'refuse') {
    s.wall.frozenUntil = s.day + SEC.frozenDays;
    warm(s, -SEC.frozenCools);
    say(s, `${SEC.agent} froze your trading account through day ${s.wall.frozenUntil}.`, 'bad');
  } else if (chance(s, secLawyerOdds(lawyer!))) {
    wonCase(s, lawyer!);
    warm(s, -SEC.lawyerCools);
    say(s, `${lawyer!.name} made ${SEC.agent} look silly. You owe nothing.`, 'good');
  } else say(s, `${lawyer!.name} lost. The fine went up to ${money(payFine(s, Math.round(fine * SEC.lawyerLost)))}.`, 'bad');
  return true;
}
