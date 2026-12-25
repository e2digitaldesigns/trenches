import { DEAL_NAMES, SUPPLIERS, SUPPLY, supplierOf, termsOf } from '../config/suppliers';
import { changeLoyalty } from '../crew/members';
import { money } from '../format';
import { addToStash } from '../homeBase';
import { book } from '../ledger';
import { say } from '../log';
import { clampQty } from '../quantity';
import { changeRespect } from '../respect';
import { stashRoom } from '../selectors';
import type { GameState, GoodId, Supply, SupplyDeal } from '../types';

/** Where you stand with every supplier who has called you, in a fixed order. */
export const supplies = (s: GameState): Supply[] => SUPPLIERS.map(({ good }) => s.supplies[good]).filter(x => x !== undefined);

export const unitPrice = ({ good, size, owed }: SupplyDeal) => Math.round(termsOf(good, size).price * (owed ? 1 + SUPPLY.lateRaise : 1));
/** Due by the end of this month, with anything left over from last month. */
export const quota = ({ good, size, owed }: SupplyDeal) => termsOf(good, size).amount + owed;
export const stillDue = (deal: SupplyDeal) => Math.max(0, quota(deal) - deal.bought);

export function exitFee(deal: SupplyDeal): number {
  const { amount, price } = termsOf(deal.good, deal.size);
  return amount * price * SUPPLY.exitMonths + deal.owed * unitPrice(deal);
}

/** Sign up, or move to a bigger deal once this month's order is filled. */
export function canSign(s: GameState, good: GoodId, size: number): boolean {
  const supply = s.supplies[good];
  if (!supply || supply.war || !DEAL_NAMES[size]) return false;
  return supply.deal ? size > supply.deal.size && !stillDue(supply.deal) : s.day >= supply.awayUntil;
}

export function signDeal(s: GameState, good: GoodId, size: number): boolean {
  const supply = s.supplies[good];
  if (!supply || !canSign(s, good, size)) return false;
  const { contact, unit, shameful } = supplierOf(good);
  const { amount, price } = termsOf(good, size);
  const isNew = !supply.deal;
  supply.deal = { good, size, endsOn: s.day + SUPPLY.month, bought: 0, owed: 0, dealers: supply.deal?.dealers ?? true };
  say(s, `You shook hands with ${contact}: ${amount} ${unit} a month at ${money(price)} each.`, 'good');
  if (shameful && isNew) shame(s);
  return true;
}

function shame(s: GameState) {
  changeRespect(s, -1, 'all');
  for (const r of s.crew) changeLoyalty(r, -SUPPLY.shameLoyalty);
  say(s, `Word got out about who you're buying from. The street is disgusted${s.crew.length ? ', and so is your crew' : ''}.`, 'bad');
}

export function orderMax(s: GameState, deal: SupplyDeal): number {
  return Math.max(0, Math.min(stashRoom(s), Math.floor(s.cash / unitPrice(deal)), quota(deal) * SUPPLY.orderLimit - deal.bought));
}

/** Orders go straight to your stash. */
export function order(s: GameState, good: GoodId, qty: number): boolean {
  const deal = s.supplies[good]?.deal;
  if (!deal) return false;
  const n = clampQty(qty, orderMax(s, deal));
  if (!n) return false;
  const price = unitPrice(deal);
  s.cash -= n * price;
  deal.bought += n;
  addToStash(s, good, n, price);
  say(s, `${n} ${supplierOf(good).unit} landed in your stash for ${money(n * price)}.`, 'good');
  return true;
}

export function toggleDealers(s: GameState, good: GoodId): boolean {
  const deal = s.supplies[good]?.deal;
  if (!deal) return false;
  deal.dealers = !deal.dealers;
  return true;
}

/** Pays the exit fee, or the price of peace if you're already at war. */
export function buyOut(s: GameState, good: GoodId): boolean {
  const supply = s.supplies[good];
  const fee = supply?.war?.fee ?? (supply?.deal && exitFee(supply.deal));
  if (!supply || fee === undefined || fee === null || s.cash < fee) return false;
  const { name, contact } = supplierOf(good);
  say(s, supply.war ? `You paid ${money(fee)} and ${lower(name)} stopped shooting.` : `You paid ${contact} ${money(fee)} to walk away. No hard feelings.`, supply.war ? 'good' : '');
  s.cash -= fee;
  book(s, 'suppliers', -fee);
  Object.assign(supply, { deal: null, war: null, awayUntil: s.day + SUPPLY.cooldown });
  return true;
}

/** "The cartel" in the middle of a sentence. */
export const lower = (name: string) => name.replace(/^The /, 'the ');
