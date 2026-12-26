import { CREW } from '../config/crew';
import { HOME } from '../config/home';
import { RATINGS } from '../config/ratings';
import { supplierOf, usualPrice } from '../config/suppliers';
import { rollConsigliere } from '../consigliere/hire';
import { calmer } from '../estate/control';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { isScared, robberyRate } from '../respect';
import { between, chance, spread } from '../rng';
import { countSales } from '../suppliers/sales';
import { marketPrice } from '../supplyDemand';
import type { GameState, Post, Runner } from '../types';
import { checkArrest } from './arrests';
import { beefRisk } from './beef';
import { rollCandidates } from './candidates';
import { deliver } from './deliveries';
import { rollDrivers } from './drivers';
import { rollLawyer } from './lawyer';
import { changeLoyalty, lieutenant, removeRunner, runners } from './members';
import { improve } from './growth';
import { guardsOf, rollMuscle } from './muscle';
import { dailyGoal, dailySales } from './posts';
import { steady } from './ratings';
import { stolenFrom } from './robberies';
import { tollOn } from '../turf/turf';

type PostedRunner = Runner & { post: Post };
const isPosted = (r: Runner): r is PostedRunner => r.post !== null;

/** Everything the crew does while you spend a day. An idle runner sits this one out. */
export function workDay(s: GameState, idle?: number) {
  if (s.stage === 'street') return;
  if (s.day % CREW.newFacesEvery === 0) rollFaces(s);
  if (!s.crew.length && !payroll(s)) return;

  const working = runners(s).filter(isPosted).filter(r => r.id !== idle);
  const selling = new Map(working.map(r => [r.id, couldSell(s, r)]));
  const supplied = deliver(s, idle, selling);
  const results = working.filter(r => r.post.stock > 0).map(r => ({ name: r.name, made: workCorner(s, r, selling.get(r.id)!, supplied.has(r.id)) }));
  payLieutenant(s, results.reduce((sum, r) => sum + Math.max(0, r.made), 0), idle);
  payWages(s);
  if (results.length) {
    s.report.crew = results.reduce((sum, r) => sum + r.made, 0);
    say(s, `Crew: ${results.map(r => `${r.name} ${r.made < 0 ? 'lost' : 'handed over'} ${money(Math.abs(r.made))}`).join(', ')}.`, s.report.crew < 0 ? 'bad' : 'good');
  }
  for (const r of working) if (!robbed(s, r)) checkArrest(s, r);
  for (const r of [...s.crew]) if (r.id !== idle) settleMood(s, r);
}

/** New people looking for work. */
export function rollFaces(s: GameState) {
  rollCandidates(s);
  rollMuscle(s);
  rollLawyer(s);
  rollConsigliere(s);
  rollDrivers(s);
}

/** How many a runner could sell today, if somebody keeps them supplied. None on a bad day. */
function couldSell(s: GameState, r: PostedRunner): number {
  if (chance(s, CREW.badDay)) return 0;
  return Math.ceil(dailySales(s, r, r.post) * spread(s, [1 - CREW.daySpread, 1 + CREW.daySpread]));
}

/** One runner's day. They keep their percentage and hand you the rest. Returns what they say you're owed. */
function workCorner(s: GameState, r: PostedRunner, selling: number, supplied: boolean): number {
  const { post } = r;
  const price = marketPrice(s, post.good);
  const rate = dailySales(s, r, post);
  const goal = dailyGoal(s, r, post, supplied ? rate : Math.min(post.stock, rate));
  if (!selling) {
    const lost = Math.min(post.stock, Math.max(1, Math.round(rate * spread(s, CREW.badDayLoss))));
    book(s, 'stolen', -Math.round(lost * post.paid));
    post.stock -= lost;
    return report(r, -Math.round(lost * price), goal);
  }
  const units = Math.min(post.stock, selling);
  const sales = Math.round(units * price);
  const theirs = Math.round(sales * r.share);
  const taken = skim(s, r, sales - theirs);
  const toll = tollOn(s, post.place, sales - theirs - taken);
  s.cash += sales - theirs - taken - toll;
  book(s, 'turf', -toll);
  book(s, 'crew', sales - taken - Math.round(units * post.paid));
  book(s, 'commission', -theirs);
  post.stock -= units;
  countSales(s, post.good, units, sales);
  // The boss of the block takes his cut after they've done their job.
  if (sales - theirs - taken >= goal) goodDay(s, r);
  return report(r, sales - theirs - taken - toll, goal);
}

/** They hit the goal. Do that often enough and you get better at it. */
function goodDay(s: GameState, r: Runner) {
  r.goodDays = (r.goodDays ?? 0) + 1;
  improve(s, r, RATINGS.growth.runner);
}

function report(r: Runner, made: number, goal: number): number {
  r.goals = [goal, ...r.goals].slice(0, CREW.reportsKept);
  r.reports = [made, ...r.reports].slice(0, CREW.reportsKept);
  return made;
}

/** Disloyal people keep some for themselves, unless they've just seen what happens to thieves. A lieutenant makes it harder. */
function skim(s: GameState, r: Runner, made: number): number {
  if (isScared(s)) return 0;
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
  const cut = Math.round(crewMade * lieutenantShare(boss));
  const extra = Math.min(s.cash, skim(s, boss, cut));
  const paid = Math.min(s.cash, cut + extra);
  s.cash -= paid;
  book(s, 'lieutenant', -paid);
  report(boss, cut + extra, cut);
}

/** Their percentage covers the whole crew once they run it, so it's a smaller slice of a bigger pie. */
export const lieutenantShare = (r: Runner) => r.share * CREW.lieutenantCut;

/** Runners work for a percentage. Everyone else gets paid by the day. */
export const payroll = (s: GameState) => [...s.muscle, ...s.drivers, ...s.lawyers].reduce((sum, member) => sum + member.wage, 0);

/** Wages come out of cash, then the bank. */
function payWages(s: GameState) {
  const due = payroll(s);
  if (s.cash + s.bank < due) {
    s.muscle = []; // these people are only here for the money
    s.drivers = [];
    s.lawyers = [];
    say(s, "You couldn't make payroll. Your muscle, drivers and lawyers all walked off.", 'bad');
    return;
  }
  const fromCash = Math.min(s.cash, due);
  s.cash -= fromCash;
  s.bank -= due - fromCash;
  book(s, 'wages', -due);
  s.report.wages = due;
}

function robbed(s: GameState, r: PostedRunner): boolean {
  const { post } = r;
  const risk = CREW.robbed * CREW.repRobbed[r.rep] * (r.home === post.place ? HOME.robbed : 1) * beefRisk(s, [r, ...guardsOf(s, r.id)], post.place);
  if (!post.stock || !chance(s, risk * robberyRate(s, post.place) * calmer(s, post.place, 'robberies'))) return false;
  // Someone who keeps cool gives up less.
  const units = Math.ceil(post.stock * spread(s, CREW.robbedLoss) * steady(r.nerve));
  const gone = stolenFrom(s, { type: 'robbery', victim: r.id, lost: Math.round(units * usualPrice(post.good)), good: post.good, units, cost: post.paid }, `Somebody robbed ${r.name} and took ${units} ${supplierOf(post.good).unit}.`);
  // The payback may already have put some of it back in their bag.
  if (gone) post.stock -= units;
  return gone;
}

/** Loyalty wears down over time. Someone who has had enough walks away with whatever they're holding. */
function settleMood(s: GameState, r: Runner) {
  changeLoyalty(r, between(s, CREW.loyalty.driftDown, CREW.loyalty.driftUp));
  if (r.loyalty >= CREW.quitsBelow || !chance(s, CREW.quitChance)) return;
  if (s.pending.some(p => (p.type === 'arrest' && p.runner === r.id) || (p.type === 'robbery' && (p.victim === r.id || p.to === r.id)))) return;
  const { post } = r;
  const units = post?.stock ?? 0;
  const taken = post ? `${units} ${supplierOf(post.good).unit}` : '';
  if (post) {
    book(s, 'stolen', -Math.round(units * post.paid));
    post.stock = 0;
  }
  removeRunner(s, r);
  say(s, `${r.name} went to work for somebody else${units ? ` and took ${taken} with them` : ''}.`, 'bad');
  s.notices.push({ type: 'runnerQuit', name: r.name, taken: units ? taken : '' });
}
