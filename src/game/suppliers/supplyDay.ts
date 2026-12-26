import { SUPPLIERS, SUPPLY, supplierOf, type Supplier } from '../config/suppliers';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { isMeeting } from '../sitDowns/trip';
import { chance, spread } from '../rng';
import { isEndless, worth } from '../selectors';
import { marketPrice } from '../supplyDemand';
import type { GameState, SupplyDeal } from '../types';
import { stillDue, supplies } from './deal';
import { countSales, dealerDemand } from './sales';
import { hit } from './war';

export function supplyDay(s: GameState) {
  if (!isEndless(s) || s.stage === 'street') return;
  for (const supply of supplies(s)) {
    // Nobody shoots, and nobody settles up, while your consigliere is at the table.
    const talking = isMeeting(s, supply.good);
    if (supply.war && !talking && chance(s, SUPPLY.hitChance)) hit(s, supply);
    if (s.over) return;
    if (!supply.deal) continue;
    if (supply.deal.discount && s.day > supply.deal.discount.until) delete supply.deal.discount;
    if (supply.deal.dealers) sellToDealers(s, supply.deal);
    if (s.day >= supply.deal.endsOn && !talking) endMonth(s, supply.deal);
  }
  // One new face at a time.
  const caller = SUPPLIERS.find(supplier => wantsToCall(s, supplier));
  if (caller) getCalled(s, caller);
}

const wantsToCall = (s: GameState, { good, callsAt, worthAt }: Supplier) => !s.supplies[good] && s.record.sold[good] >= callsAt && worth(s) >= worthAt;

function getCalled(s: GameState, { good, contact, about }: Supplier) {
  s.supplies[good] = { good, deal: null, war: null, awayUntil: 0 };
  s.notices.push({ type: 'supplierCall', good });
  say(s, `${contact} wants to meet you. ${about}`, 'good');
}

/** You're the source now, so other dealers come to you. */
function sellToDealers(s: GameState, deal: SupplyDeal) {
  const { good } = deal;
  const n = Math.min(s.stash[good], Math.round(dealerDemand(s, deal) * spread(s, SUPPLY.dealerSpread)));
  if (!n) return;
  const made = n * Math.round(marketPrice(s, good) * spread(s, SUPPLY.dealerPay));
  s.stash[good] -= n;
  s.cash += made;
  book(s, 'dealers', made - Math.round(n * s.stashPaid[good]));
  s.report.dealers += made;
  countSales(s, good, n, made);
  say(s, `Other dealers bought ${n} ${supplierOf(good).unit} from your stash for ${money(made)}.`, 'good');
}

function endMonth(s: GameState, deal: SupplyDeal) {
  const missing = stillDue(deal);
  if (missing) {
    s.pending.push({ type: 'supplyDue', good: deal.good, missing });
    return;
  }
  Object.assign(deal, { bought: 0, owed: 0, stretched: false, endsOn: s.day + SUPPLY.month });
  say(s, `You bought everything you promised this month. ${supplierOf(deal.good).contact} is happy.`, 'good');
}
