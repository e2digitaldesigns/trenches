import { CONSIGLIERE as C } from '../config/consigliere';
import { CREW } from '../config/crew';
import { DRIVERS } from '../config/drivers';
import { goodById, GOODS } from '../config/goods';
import { placeById, PLACES } from '../config/places';
import { RULES } from '../config/rules';
import { usualPrice } from '../config/suppliers';
import { stops } from '../crew/drivers';
import { runners } from '../crew/members';
import { assignedTo } from '../crew/muscle';
import { dailyGoal, dailySales, runnerAt } from '../crew/posts';
import { promotable, whyNotReady } from '../crew/promotion';
import { orderMax, unitPrice } from '../suppliers/deal';
import type { GameState, GoodId, GuardPost, PlaceId, Post, Runner, Tip } from '../types';
import type { Answers } from './topics';

/** Who, if anyone, is stealing. */
export function aboutBooks(s: GameState): Answers | null {
  if (!s.crew.length) return null;
  const check = (r: Runner): Tip => ({ text: `Check ${r.name}'s books. Something about those numbers bothers me.`, move: { type: 'checkBooks', id: r.id } });
  const allClear: Tip = { text: "I went over what the crew handed in, and I don't think anybody is stealing from you." };
  const thief = [...s.crew].sort((a, b) => b.skimmed - a.skimmed)[0];
  const honest = s.crew.find(r => !r.skimmed);
  if (thief.skimmed) return { good: check(thief), bad: honest ? check(honest) : allClear };
  // Everyone is clean, so only bring it up if there are a few days of numbers to go over.
  return honest && honest.reports.length >= CREW.trendDays ? { good: allClear, bad: check(honest) } : null;
}

/** Somebody who's close to stealing or walking out. */
export function aboutUnhappy(s: GameState): Answers | null {
  const [r] = s.crew.filter(x => x.loyalty < CREW.looksUnhappy && x.share < CREW.shareMax).sort((a, b) => a.loyalty - b.loyalty);
  if (!r) return null;
  return {
    good: { text: `${r.name} isn't happy, and unhappy people steal and leave. A bigger percentage would help.`, move: { type: 'raise', id: r.id } },
    bad: { text: `${r.name} is grumbling about money. Ignore it. Give one a raise and they'll all want one.` },
  };
}

/** Whether there are enough drivers to keep everyone outside the Bronx going. */
export function aboutDrivers(s: GameState): Answers | null {
  const corners = runners(s).filter(r => r.post && r.post.place !== 'bronx').length;
  const reach = s.drivers.reduce((sum, d) => sum + stops(d), 0);
  if (corners <= reach || s.drivers.length >= DRIVERS.max) return null;
  const [best] = [...s.driverCandidates].sort((a, b) => b.skill - a.skill);
  const count = `${corners} runner${corners > 1 ? 's' : ''} outside the Bronx`;
  return {
    good: { text: `You have ${count} and enough drivers for ${reach || 'none'}. ${best ? `Hire ${best.name}.` : 'Find another driver.'}`, move: best && { type: 'hireDriver', id: best.id } },
    bad: { text: `You have ${count}, and that's fine. Another driver is just another wage.` },
  };
}

/** Who's ready to run the street. A weak adviser can talk you into the wrong person, or out of the right one. */
export function aboutLieutenant(s: GameState): Answers | null {
  const could = promotable(s);
  if (!could.length) return null;
  const yes = (r: Runner): Tip => ({ text: `${r.name} is lieutenant material. Put them in charge of the street.`, move: { type: 'promote', id: r.id } });
  const ready = could.find(r => !whyNotReady(s, r));
  const wrong = could.find(r => whyNotReady(s, r));
  if (ready) return { good: yes(ready), bad: wrong ? yes(wrong) : { text: `${ready.name} isn't ready to run the street. Give it time.` } };
  return { good: { text: `Don't make ${wrong!.name} your lieutenant yet. ${whyNotReady(s, wrong!)}.` }, bad: yes(wrong!) };
}

interface Job {
  runner: Runner;
  place: PlaceId;
  good: GoodId;
  /** What you'd clear on a normal day, after their percentage and what the product cost. */
  profit: number;
}

/** What a unit costs you: the deal price if you have one, or whatever is in the stash. */
function costOf(s: GameState, good: GoodId): number {
  const deal = s.supplies[good]?.deal;
  return deal ? unitPrice(deal) : s.stashPaid[good];
}

/** Every job a runner could do with product you can actually get them. */
function jobsFor(s: GameState, runner: Runner): Job[] {
  const goods = GOODS.map(g => g.id).filter(good => s.supplies[good]?.deal || s.stash[good] >= dailySales(s, runner, { place: 'bronx', good }) * C.stockDays);
  return PLACES.filter(p => (runnerAt(s, p.id)?.id ?? runner.id) === runner.id).flatMap(({ id: place }) => goods.map(good => ({ runner, place, good, profit: profitOf(s, runner, { place, good }) })));
}

const profitOf = (s: GameState, r: Runner, job: Pick<Post, 'place' | 'good'>) => dailyGoal(s, r, job) - dailySales(s, r, job) * costOf(s, job.good);

/** The most useful change to who works where, against one that makes things worse. */
export function aboutRunners(s: GameState): Answers | null {
  const now = (r: Runner) => (r.post && (r.post.stock || s.stash[r.post.good]) ? Math.max(0, profitOf(s, r, r.post)) : 0);
  const [best] = runners(s).flatMap(r => jobsFor(s, r)).sort((a, b) => b.profit - now(b.runner) - (a.profit - now(a.runner)));
  if (!best || best.profit <= now(best.runner) * C.worthwhile) return null;
  const worst = jobsFor(s, best.runner).sort((a, b) => a.profit - b.profit)[0];
  if (worst.profit >= best.profit * 0.7) return null;
  const tip = ({ runner, place, good }: Job): Tip => ({
    text: `Put ${runner.name} on ${goodById(good).name.toLowerCase()} in ${placeById(place).name.replace('The ', 'the ')}. I think that's their best spot.`,
    move: { type: 'assign', id: runner.id, place, good },
  });
  return { good: tip(best), bad: tip(worst) };
}

/** Whether the stash can keep the crew going. */
export function aboutStock(s: GameState): Answers | null {
  const needs = GOODS.map(({ id: good, name }) => {
    const selling = runners(s).filter(r => r.post?.good === good);
    const perDay = selling.reduce((sum, r) => sum + dailySales(s, r, r.post!), 0);
    return { good, name: name.toLowerCase(), perDay, days: perDay ? (s.stash[good] + selling.reduce((sum, r) => sum + r.post!.stock, 0)) / perDay : Infinity };
  });
  const [low] = needs.sort((a, b) => a.days - b.days);
  if (low.days > C.stockDays) return null;
  const deal = s.supplies[low.good]?.deal;
  const qty = deal ? Math.min(orderMax(s, deal), Math.ceil(low.perDay * C.stockDays * 2)) : 0;
  return {
    good: { text: `The crew is about to run out of ${low.name}. Get more into the stash.`, move: qty > 0 ? { type: 'order', good: low.good, qty } : undefined },
    bad: { text: `The crew has plenty of ${low.name}. Don't tie up more money in it yet.` },
  };
}

/** Where a guard with nothing to do would help the most. */
export function aboutGuards(s: GameState): Answers | null {
  const guard = s.muscle.find(m => m.guards === null && !m.watching);
  if (!guard) return null;
  const risk = (r: Runner) => (r.post ? r.post.stock * usualPrice(r.post.good) * CREW.robbed : 0);
  const load = Math.max(0, ...runners(s).map(r => (r.post ? dailySales(s, r, r.post) * usualPrice(r.post.good) : 0)));
  const open = [
    { who: 'you' as GuardPost, name: 'you', risk: s.cash * RULES.mugChance * 0.2 },
    ...runners(s).map(r => ({ who: r.id as GuardPost, name: r.name, risk: risk(r) })),
    ...s.drivers.map(d => ({ who: d.id as GuardPost, name: d.name, risk: load * DRIVERS.tripRisk * DRIVERS.robbed })),
  ].filter(({ who }) => !assignedTo(s, who).length).sort((a, b) => b.risk - a.risk);
  if (open.length < 2 || open[0].risk === open[open.length - 1].risk) return null;
  const tip = ({ who, name }: (typeof open)[number]): Tip => ({ text: `Have ${guard.name} guard ${name}. That's where you have the most to lose.`, move: { type: 'guard', id: guard.id, who } });
  return { good: tip(open[0]), bad: tip(open[open.length - 1]) };
}
