import { CREW } from '../config/crew';
import { usualPrice } from '../config/suppliers';
import { rollConsigliere } from '../consigliere/hire';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { between, chance, spread } from '../rng';
import { enforcer, sendCrew } from '../payback';
import { robberyRate } from '../respect';
import { countSales } from '../suppliers/sales';
import type { GameState, Post, Robbery, Runner } from '../types';
import { checkArrest } from './arrests';
import { rollCandidates } from './candidates';
import { rollLawyer } from './lawyer';
import { changeLoyalty, lieutenant, removeRunner, runners } from './members';
import { guardsStop, rollMuscle } from './muscle';
import { expectedProfit } from './posts';

type PostedRunner = Runner & { post: Post };
const isPosted = (r: Runner): r is PostedRunner => r.post !== null;

/** Everything the crew does while you spend a day. An idle runner sits this one out. */
export function workDay(s: GameState, idle?: number) {
  if (s.stage === 'street') return;
  if (s.day % CREW.newFacesEvery === 0) {
    rollCandidates(s);
    rollMuscle(s);
    rollLawyer(s);
    rollConsigliere(s);
  }
  if (!s.crew.length && !s.muscle.length && !s.lawyer) return;

  const working = runners(s).filter(isPosted).filter(r => r.id !== idle);
  const results = working.map(r => ({ name: r.name, made: workCorner(s, r) }));
  payLieutenant(s, results.reduce((sum, r) => sum + Math.max(0, r.made), 0), idle);
  payWages(s);
  if (results.length) {
    const total = results.reduce((sum, r) => sum + r.made, 0);
    s.report.crew = total;
    say(s, `Crew: ${results.map(r => `${r.name} ${r.made < 0 ? 'lost' : 'made'} ${money(Math.abs(r.made))}`).join(', ')}.`, total < 0 ? 'bad' : 'good');
  }
  for (const r of working) if (!robbed(s, r)) checkArrest(s, r);
  for (const r of [...s.crew]) if (r.id !== idle) settleMood(s, r);
}

/** One runner's day. Returns what they say they made. */
function workCorner(s: GameState, r: PostedRunner): number {
  countSales(s, r.post.good, Math.round(r.post.budget / usualPrice(r.post.good)));
  const goal = expectedProfit(s, r, r.post);
  if (chance(s, CREW.badDay)) {
    const lost = Math.round(r.post.budget * spread(s, CREW.badDayLoss));
    r.post.budget -= lost;
    book(s, 'crew', -lost);
    return report(r, -lost, goal);
  }
  const made = Math.round(goal * spread(s, [1 - CREW.daySpread, 1 + CREW.daySpread]));
  const taken = skim(s, r, made);
  s.cash += made - taken;
  book(s, 'crew', made - taken);
  return report(r, made - taken, goal);
}

function report(r: Runner, made: number, goal: number): number {
  r.goals = [goal, ...r.goals].slice(0, CREW.reportsKept);
  r.reports = [made, ...r.reports].slice(0, CREW.reportsKept);
  return made;
}

/** Disloyal people keep some for themselves. A lieutenant makes that harder. */
function skim(s: GameState, r: Runner, made: number): number {
  const watched = lieutenant(s) && r.id !== s.lieutenant ? CREW.lieutenantSkimCut : 1;
  if (!chance(s, (Math.max(0, CREW.honestAt - r.loyalty) / CREW.skimRange) * watched)) return 0;
  const taken = Math.round(made * spread(s, CREW.skimShare));
  r.skimmed += taken;
  return taken;
}

/** The lieutenant gets a cut of the good days, and may help themselves to more. */
function payLieutenant(s: GameState, crewMade: number, idle?: number) {
  const boss = lieutenant(s);
  if (!boss || boss.id === idle || !crewMade) return;
  const cut = Math.round(crewMade * CREW.lieutenantCut);
  const extra = Math.min(s.cash, skim(s, boss, cut));
  const paid = Math.min(s.cash, cut + extra);
  s.cash -= paid;
  book(s, 'lieutenant', -paid);
  report(boss, cut + extra, cut);
}

export const payroll = (s: GameState) => [...s.crew, ...s.muscle].reduce((sum, member) => sum + member.wage, s.lawyer?.wage ?? 0);

/** Wages come out of cash, then the bank. */
function payWages(s: GameState) {
  const due = payroll(s);
  if (s.cash + s.bank < due) {
    for (const r of s.crew) changeLoyalty(r, CREW.loyalty.unpaid);
    s.muscle = []; // these two are only here for the money
    s.lawyer = null;
    say(s, "You couldn't make payroll. The crew won't forget it, and any muscle or lawyer you had walked off.", 'bad');
    return;
  }
  const fromCash = Math.min(s.cash, due);
  s.cash -= fromCash;
  s.bank -= due - fromCash;
  book(s, 'wages', -due);
  s.report.wages = due;
}

function robbed(s: GameState, r: PostedRunner): boolean {
  if (!chance(s, CREW.robbed * robberyRate(s))) return false;
  const lost = Math.round(r.post.budget * spread(s, CREW.robbedLoss));
  if (guardsStop(s, r.id, lost)) return false;
  r.post.budget -= lost;
  book(s, 'stolen', -lost);
  say(s, `${r.name} says somebody robbed them. ${money(lost)} is gone.`, 'bad');
  const robbery: Robbery = { type: 'robbery', victim: r.id, lost };
  const boss = lieutenant(s);
  const helper = boss && enforcer(s, robbery);
  if (helper) sendCrew(s, robbery, helper); // the lieutenant handles it without asking
  else s.pending.push(robbery);
  return true;
}

/** Loyalty wears down over time. Someone who has had enough walks away with half your money. */
function settleMood(s: GameState, r: Runner) {
  changeLoyalty(r, between(s, CREW.loyalty.driftDown, CREW.loyalty.driftUp));
  if (r.loyalty >= CREW.quitsBelow || !chance(s, CREW.quitChance)) return;
  if (s.pending.some(p => (p.type === 'arrest' && p.runner === r.id) || (p.type === 'robbery' && p.victim === r.id))) return;
  const taken = Math.round((r.post?.budget ?? 0) / 2);
  if (r.post) r.post.budget -= taken;
  book(s, 'stolen', -taken);
  removeRunner(s, r);
  say(s, `${r.name} went to work for somebody else${taken ? ` and took ${money(taken)} of yours` : ''}.`, 'bad');
  s.notices.push({ type: 'runnerQuit', name: r.name, taken });
}
