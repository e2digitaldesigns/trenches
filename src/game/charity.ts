import { RULES as R } from './config/rules';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { giftScale, rollSteps } from './gifts';
import { isEndless, place } from './selectors';
import type { GameState } from './types';

/** Price of taking off one star. It follows your cash and bank, up to a limit. */
export function donationCost(s: GameState): number {
  // Endless games take a smaller bite, since you're there for the long haul.
  const funds = s.cash + s.bank;
  const rate = isEndless(s) ? R.donationShareEndless * Math.min(1, (funds / R.donationFrom) ** -R.donationShrink) : R.donationShare;
  const share = s.stars * Math.max(R.donationMin, Math.round(funds * rate));
  const cap = s.stars ** 2 * (R.donationCapBase + R.donationCapPerDay * s.day);
  return Math.min(share, cap);
}

export const canDonate = (s: GameState) => s.stars > 0 && s.cash + s.bank >= donationCost(s);

/** The bank covers what your cash can't. */
/** In an endless game you give what you like, and the charity takes off stars to match. Otherwise it's the asking price for one star. */
export function donate(s: GameState, amount?: number): boolean {
  const { charity } = place(s);
  if (!charity || !s.stars) return false;
  const asked = donationCost(s);
  const cost = isEndless(s) && amount !== undefined ? Math.round(amount) : asked;
  if (cost < 1 || s.cash + s.bank < cost) return false;
  const fromCash = Math.min(s.cash, cost);
  s.cash -= fromCash;
  s.bank -= cost - fromCash;
  book(s, 'donations', -cost);
  const off = isEndless(s) ? Math.min(s.stars, rollSteps(s, giftScale(cost, asked))) : 1;
  s.stars -= off;
  s.record.donated += cost;
  const left = s.stars ? `Down to ${s.stars} star${s.stars > 1 ? 's' : ''}.` : "You're no longer wanted.";
  say(s, `You gave ${money(cost)} to the ${charity}. ${off ? left : "It wasn't enough to make a difference."}`, off ? 'good' : '');
  return true;
}
