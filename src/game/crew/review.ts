import { CREW } from '../config/crew';
import { money } from '../format';
import type { GameState, Runner } from '../types';

export interface Finding {
  /** Short version for the crew list. Left out when there's nothing to do about it. */
  flag?: string;
  text: string;
  /** What would help. */
  fix?: 'checkBooks' | 'topUp' | 'raise';
}

const percent = (share: number) => `${Math.round(share * 100)}%`;
/** The least an honest runner brings in on a day that isn't a loss. */
const honestLow = 1 - CREW.daySpread;

/** Why someone is short of their goal, using only what you could work out yourself. The worst comes first. */
export function reviewRunner(s: GameState, r: Runner): Finding[] {
  const unhappy: Finding[] = r.loyalty < CREW.looksUnhappy
    ? [{ flag: 'Seems unhappy', text: 'They seem unhappy. Unhappy people steal and quit, and a raise would help.', fix: 'raise' }]
    : [];
  if (r.id === s.lieutenant || !r.post) return unhappy;
  return [...missingMoney(r), ...smallBudget(r), ...unhappy, ...lastDay(r)];
}

function missingMoney(r: Runner): Finding[] {
  const days = r.reports.map((made, i) => ({ made, share: made / (r.goals[i] || Infinity) })).filter((d, i) => d.made >= 0 && r.goals[i]);
  const worst = Math.min(...days.map(d => d.share));
  if (worst < honestLow - 0.01) {
    return [{
      flag: 'Money looks missing', fix: 'checkBooks',
      text: `They handed over just ${percent(worst)} of a day's goal. Even a slow day should bring in ${percent(honestLow)}, so somebody is probably skimming.`,
    }];
  }
  const average = days.reduce((sum, d) => sum + d.share, 0) / days.length;
  if (days.length < CREW.trendDays || average >= CREW.trendShare) return [];
  return [{
    flag: 'Keeps coming up short', fix: 'checkBooks',
    text: `They've averaged ${percent(average)} of their goal over ${days.length} days. It could be bad luck, or they could be keeping some.`,
  }];
}

function smallBudget({ post }: Runner): Finding[] {
  if (!post?.given || post.budget >= post.given * 0.95) return [];
  return [{
    flag: 'Needs more money to work with', fix: 'topUp',
    text: `They're down to ${money(post.budget)} of the ${money(post.given)} you gave them, after losses, robberies or arrests. Less money to work with means a lower goal.`,
  }];
}

function lastDay({ reports: [made], goals: [goal] }: Runner): Finding[] {
  if (made === undefined || !goal) return [];
  if (made < 0) return [{ text: `They lost ${money(-made)} of product on their last day. That happens to everybody about one day in ${Math.round(1 / CREW.badDay)}.` }];
  const share = made / goal;
  if (share >= 0.95 || share < honestLow - 0.01) return [];
  return [{ text: `Their last day was slow, at ${percent(share)} of the goal. Normal days land anywhere from ${percent(honestLow)} to ${percent(1 + CREW.daySpread)}.` }];
}
