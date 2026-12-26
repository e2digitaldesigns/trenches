import { FUNDRAISER_LIST, FUNDRAISERS, fundraiserById, type Fundraiser } from './config/fundraisers';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { giftScale } from './gifts';
import { hasPerk } from './perks';
import { changeRespect } from './respect';
import { chance, pick } from './rng';
import { isEndless, productCost } from './selectors';
import type { FundraiserAsk, GameState } from './types';

/** Rounded to two digits, because nobody asks for $18,437. */
function askingPrice(s: GameState, { share, most = Infinity }: Fundraiser): number {
  const funds = s.cash + s.bank;
  const scaled = share * Math.min(1, (funds / FUNDRAISERS.shrinkFrom) ** -FUNDRAISERS.shrink);
  const price = Math.min(most, Math.max(FUNDRAISERS.min, funds * scaled));
  const step = 10 ** (Math.floor(Math.log10(price)) - 1);
  return Math.round(price / step) * step;
}

/** People only ask once you look like somebody with money to give. */
const isNoticed = (s: GameState) => s.stage !== 'street' || s.bank + productCost(s) >= FUNDRAISERS.noticedAt;

/** Now and then, somebody in the neighborhood asks for your help. */
export function meetFundraiser(s: GameState) {
  if (!isEndless(s) || !isNoticed(s) || s.day < s.nextAsk) return;
  const asking = FUNDRAISER_LIST.filter(f => f.places.includes(s.at) && !hasPerk(s, f.id) && !(f.needsCrew && !s.crew.length) && s.cash >= askingPrice(s, f));
  if (!asking.length || !chance(s, FUNDRAISERS.chance)) return;
  const f = pick(s, asking);
  s.nextAsk = s.day + FUNDRAISERS.gap;
  s.pending.push({ type: 'fundraiser', id: f.id, price: askingPrice(s, f) });
}

/** Days of the perk a gift buys, and whether it's enough for what happens right away. */
export function giftDays(id: FundraiserAsk['id'], paid: number, asked: number) {
  const scale = giftScale(paid, asked);
  return { days: Math.round(fundraiserById(id).days * scale), full: scale >= 1 };
}

/** You can give what you like. The asking price is the best deal, and more buys a longer perk, up to double. */
export function answerFundraiser(s: GameState, { id, price }: FundraiserAsk, yes: boolean, amount = price): boolean {
  const paid = Math.round(amount);
  if (yes && (paid < 1 || s.cash < paid)) return false;
  s.pending.shift();
  if (!yes) return true;
  const { thanks } = fundraiserById(id);
  const { days, full } = giftDays(id, paid, price);
  s.cash -= paid;
  book(s, 'donations', -paid);
  s.record.donated += paid;
  if (days > 0) s.perks[id] = Math.max(s.perks[id] ?? 0, s.day + days);
  if (full && id === 'noCops') s.stars = 0;
  if (full && id === 'respect') changeRespect(s, 1, 'all');
  say(s, days > 0 ? `You donated ${money(paid)}. ${thanks} It lasts ${days} day${days > 1 ? 's' : ''}.` : `You donated ${money(paid)}. It was too little to make a difference.`, days > 0 ? 'good' : '');
  return true;
}
