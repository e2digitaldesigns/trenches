import { CONSIGLIERE as C } from '../config/consigliere';
import { CREW } from '../config/crew';
import { GOODS } from '../config/goods';
import { PLACES } from '../config/places';
import { RULES } from '../config/rules';
import { runners } from '../crew/members';
import { guardsOf } from '../crew/muscle';
import { expectedProfit, maxBudget, runnerAt } from '../crew/posts';
import { shortMoney } from '../format';
import type { GameState, GuardPost, Post, Runner, Tip } from '../types';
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

interface Job {
  runner: Runner;
  post: Post;
  /** Compared to what they do now. */
  gain: number;
}

/** Every other job a runner could do with half your spare cash. */
function jobsFor(s: GameState, runner: Runner): Job[] {
  const now = runner.post ? expectedProfit(s, runner, runner.post) : 0;
  const funds = (runner.post?.budget ?? 0) + Math.floor(s.cash / 2);
  return PLACES.filter(p => (runnerAt(s, p.id)?.id ?? runner.id) === runner.id).flatMap(p => GOODS.map(g => {
    const post: Post = { place: p.id, good: g.id, budget: Math.min(maxBudget(g.id), funds) };
    return { runner, post, gain: expectedProfit(s, runner, post) - now };
  })).filter(job => job.post.budget > 0);
}

/** The most useful change to who works where, against one that makes things worse. */
export function aboutRunners(s: GameState): Answers | null {
  const byGain = (a: Job, b: Job) => b.gain - a.gain;
  const [best] = runners(s).flatMap(r => jobsFor(s, r)).sort(byGain);
  if (!best) return null;
  const now = best.runner.post ? expectedProfit(s, best.runner, best.runner.post) : 0;
  if (best.gain <= 0 || now + best.gain < now * C.worthwhile) return null;
  const worst = jobsFor(s, best.runner).sort(byGain).pop()!;
  if (worst.gain >= best.gain / 2) return null;
  const tip = ({ runner, post }: Job): Tip => ({
    text: `Put ${runner.name} on ${GOODS.find(g => g.id === post.good)!.name.toLowerCase()} in ${PLACES.find(p => p.id === post.place)!.name.replace('The ', 'the ')}, with ${shortMoney(post.budget)} to work with. I think that's their best spot.`,
    move: { type: 'assign', id: runner.id, ...post },
  });
  return { good: tip(best), bad: tip(worst) };
}

/** Where a guard with nothing to do would help the most. */
export function aboutGuards(s: GameState): Answers | null {
  const guard = s.muscle.find(m => m.guards === null);
  if (!guard) return null;
  const open = [
    { who: 'you' as GuardPost, name: 'you', risk: s.cash * RULES.mugChance },
    ...runners(s).map(r => ({ who: r.id as GuardPost, name: r.name, risk: (r.post?.budget ?? 0) * CREW.robbed })),
  ].filter(({ who }) => !guardsOf(s, who).length).sort((a, b) => b.risk - a.risk);
  if (open.length < 2 || open[0].risk === open[open.length - 1].risk) return null;
  const tip = ({ who, name }: (typeof open)[number]): Tip => ({ text: `Have ${guard.name} guard ${name}. That's where you have the most to lose.`, move: { type: 'guard', id: guard.id, who } });
  return { good: tip(open[0]), bad: tip(open[open.length - 1]) };
}
