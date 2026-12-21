import { SHARK_SHORT } from '../config/people';
import { DEAL_NAMES, supplierOf, termsOf } from '../config/suppliers';
import { money, shortMoney } from '../format';
import { place } from '../selectors';
import { supplies } from '../suppliers/deal';
import type { GameState, Tip } from '../types';
import type { Answers } from './topics';

export function aboutDebt(s: GameState): Answers | null {
  if (!s.debt || s.cash < s.debt) return null;
  return {
    good: {
      text: `Pay ${SHARK_SHORT} off${place(s).home ? '' : " next time you're in the Bronx"}. You owe ${money(s.debt)}, and it grows 10% every day.`,
      move: { type: 'money', kind: 'repay', amount: s.debt },
    },
    bad: { text: `Let ${SHARK_SHORT} wait. You owe ${money(s.debt)}, and that money does more for you on the street.` },
  };
}

/** Before the office, the bank is the one place muggers can't reach. */
export function aboutBank(s: GameState): Answers | null {
  if (s.stage !== 'crew' || s.cash < 100000 || s.cash < s.bank) return null;
  return {
    good: { text: `You're carrying ${shortMoney(s.cash)}. Put some of it in the bank, because a mugger can take almost a third of what's on you.` },
    bad: { text: `Keep your ${shortMoney(s.cash)} on you. Money in the bank doesn't earn anything, and you never know when you'll need it.` },
  };
}

/** Which size of deal to sign with someone you haven't signed with yet. */
export function aboutSuppliers(s: GameState): Answers | null {
  for (const { good, deal, war, awayUntil } of supplies(s)) {
    const { contact, shameful } = supplierOf(good);
    if (deal || war || shameful || s.day < awayUntil) continue;
    const cost = (size: number) => termsOf(good, size).amount * termsOf(good, size).price;
    const sizes = DEAL_NAMES.map((_, size) => size);
    const fits = sizes.filter(size => cost(size) <= s.cash * 0.6).pop();
    const tooBig = sizes.find(size => cost(size) > s.cash * 1.2);
    if (fits === undefined || tooBig === undefined) continue;
    const tip = (size: number): Tip => ({ text: `Sign the ${DEAL_NAMES[size].toLowerCase()} deal with ${contact}. It's the right size for you.` });
    return { good: tip(fits), bad: tip(tooBig) };
  }
  return null;
}
