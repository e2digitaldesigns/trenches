import { CREW } from '../config/crew';
import { supplierOf } from '../config/suppliers';
import { money, percent } from '../format';
import { whyPrice } from '../supplyDemand';
import type { GameState, Runner } from '../types';
import { isLaidUp } from './members';
import { dailySales } from './posts';

export interface Finding {
  /** Short version for the crew list. Left out when there's nothing to do about it. */
  flag?: string;
  text: string;
  /** What would help, when there's a button for it. */
  fix?: 'checkBooks' | 'raise';
}

const round = (share: number) => percent(Math.round(share * 100) / 100);
/** The least an honest runner brings in on a day that isn't a loss. */
const honestLow = 1 - CREW.daySpread;

/** Why someone is short of their goal, using only what you could work out yourself. The worst comes first. */
export function reviewRunner(s: GameState, r: Runner): Finding[] {
  const unhappy: Finding[] = r.loyalty < CREW.looksUnhappy
    ? [{ flag: 'Seems unhappy', text: 'They seem unhappy. Unhappy people steal and quit, and a bigger percentage would help.', fix: 'raise' }]
    : [];
  if (isLaidUp(s, r)) return [{ text: `They're still hurt from being roughed up, and can't work through day ${r.laidUpUntil}.` }, ...unhappy];
  if (r.id === s.lieutenant || !r.post) return unhappy;
  const market = whyPrice(s, r.post.good);
  const news: Finding[] = market ? [{ text: `${market.direction === 'high' ? 'Prices are up, so their goal is too.' : 'Prices are down, so their goal is too.'} ${market.text}` }] : [];
  return [...lowOnProduct(s, r), ...missingMoney(r), ...badName(r), ...unhappy, ...news, ...lastDay(r)];
}

function lowOnProduct(s: GameState, r: Runner): Finding[] {
  const { post } = r;
  if (!post || post.stock >= dailySales(s, r, post) * 0.5) return [];
  const { unit } = supplierOf(post.good);
  const flag = post.stock ? 'Low on product' : 'Out of product';
  const left = post.stock ? `They only have ${post.stock} ${unit} left.` : 'They have nothing to sell.';
  if (!s.stash[post.good]) return [{ flag, text: `${left} There's no ${unit === 'bricks' ? 'cocaine' : unit} in your stash to send them, so stock up.` }];
  if (post.place === 'bronx') return [{ flag, text: `${left} The stash is right there, so they'll pick some up tomorrow.` }];
  if (!s.drivers.length) return [{ flag, text: `${left} There's ${s.stash[post.good]} in your stash, but you need a driver to bring it to them. You can also hand it over yourself on their corner.` }];
  return [{ flag, text: `${left} A driver should reach them soon. If this keeps happening, you need more drivers.` }];
}

function missingMoney(r: Runner): Finding[] {
  const days = r.reports.map((made, i) => ({ made, share: made / (r.goals[i] || Infinity) })).filter((d, i) => d.made >= 0 && r.goals[i]);
  const worst = Math.min(...days.map(d => d.share));
  if (worst < honestLow - 0.01) {
    return [{
      flag: 'Money looks missing', fix: 'checkBooks',
      text: `They handed over just ${round(worst)} of a day's goal. Even a slow day should bring in ${round(honestLow)}, so somebody is probably skimming.`,
    }];
  }
  const average = days.reduce((sum, d) => sum + d.share, 0) / days.length;
  if (days.length < CREW.trendDays || average >= CREW.trendShare) return [];
  return [{
    flag: 'Keeps coming up short', fix: 'checkBooks',
    text: `They've averaged ${round(average)} of their goal over ${days.length} days. It could be bad luck, or they could be keeping some.`,
  }];
}

function badName({ rep }: Runner): Finding[] {
  if (rep >= CREW.repStart - 1) return [];
  return [{ flag: 'Bad reputation', text: `Nobody is afraid of them, so they sell less and get robbed more. Get back what's stolen from them and make an example of the thief to fix it.` }];
}

function lastDay({ reports: [made], goals: [goal] }: Runner): Finding[] {
  if (made === undefined || !goal) return [];
  if (made < 0) return [{ text: `They had to dump ${money(-made)} of product on their last day. That happens to everybody about one day in ${Math.round(1 / CREW.badDay)}.` }];
  const share = made / goal;
  if (share >= 0.95 || share < honestLow - 0.01) return [];
  return [{ text: `Their last day was slow, at ${round(share)} of the goal. Normal days land anywhere from ${round(honestLow)} to ${round(1 + CREW.daySpread)}.` }];
}
