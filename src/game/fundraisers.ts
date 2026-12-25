import { FUNDRAISER_LIST, FUNDRAISERS, fundraiserById, type Fundraiser } from './config/fundraisers';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { hasPerk } from './perks';
import { changeRespect } from './respect';
import { chance, pick } from './rng';
import { isEndless } from './selectors';
import type { FundraiserAsk, GameState } from './types';

/** Rounded to two digits, because nobody asks for $18,437. */
function askingPrice(s: GameState, { share }: Fundraiser): number {
  const price = Math.max(FUNDRAISERS.min, (s.cash + s.bank) * share);
  const step = 10 ** (Math.floor(Math.log10(price)) - 1);
  return Math.round(price / step) * step;
}

/** Now and then, somebody in the neighborhood asks for your help. */
export function meetFundraiser(s: GameState) {
  if (!isEndless(s) || s.day < s.nextAsk) return;
  const asking = FUNDRAISER_LIST.filter(f => f.places.includes(s.at) && !hasPerk(s, f.id) && !(f.needsCrew && !s.crew.length) && s.cash >= askingPrice(s, f));
  if (!asking.length || !chance(s, FUNDRAISERS.chance)) return;
  const f = pick(s, asking);
  s.nextAsk = s.day + FUNDRAISERS.gap;
  s.pending.push({ type: 'fundraiser', id: f.id, price: askingPrice(s, f) });
}

export function answerFundraiser(s: GameState, { id, price }: FundraiserAsk, yes: boolean): boolean {
  if (yes && s.cash < price) return false;
  s.pending.shift();
  if (!yes) return true;
  const { days, thanks } = fundraiserById(id);
  s.cash -= price;
  book(s, 'donations', -price);
  s.record.donated += price;
  s.perks[id] = s.day + days;
  if (id === 'noCops') s.stars = 0;
  if (id === 'respect') changeRespect(s, 1, 'all');
  say(s, `You donated ${money(price)}. ${thanks}`, 'good');
  return true;
}
