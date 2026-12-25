import { RULES as R } from './config/rules';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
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
export function donate(s: GameState): boolean {
  const { charity } = place(s);
  if (!charity || !canDonate(s)) return false;
  const cost = donationCost(s);
  const fromCash = Math.min(s.cash, cost);
  s.cash -= fromCash;
  s.bank -= cost - fromCash;
  book(s, 'donations', -cost);
  s.stars--;
  s.record.donated += cost;
  say(s, `You gave ${money(cost)} to the ${charity}. ${s.stars ? `Down to ${s.stars} star${s.stars > 1 ? 's' : ''}.` : "You're no longer wanted."}`, 'good');
  return true;
}
