import { goodById } from '../../game/config/goods';
import { GOONS } from '../../game/config/goons';
import { SHARK } from '../../game/config/people';
import { RULES } from '../../game/config/rules';
import { supplierOf } from '../../game/config/suppliers';
import { findRunner } from '../../game/crew/members';
import { handOffMax } from '../../game/crew/posts';
import { money } from '../../game/format';
import { inTrouble, moneyMax, stashMax } from '../../game/homeBase';
import type { Move } from '../../game/moves';
import { isEndless, maxBuy, room, sellPrice, stashRoom } from '../../game/selectors';
import { orderMax, stillDue, unitPrice } from '../../game/suppliers/deal';
import type { GameState } from '../../game/types';
import type { AmountRequest } from './dialogRequest';

/** Everything the amount window needs for one kind of move. */
export interface AmountSpec {
  title: string;
  line: string;
  verb: string;
  max: number;
  /** Line under the slider for a chosen amount. */
  total: (n: number) => string;
  move: (n: number) => Move;
}

type TradeRequest = Extract<AmountRequest, { type: 'trade' }>;
type StashRequest = Extract<AmountRequest, { type: 'moveStash' }>;
type OrderRequest = Extract<AmountRequest, { type: 'order' }>;
type HandOffRequest = Extract<AmountRequest, { type: 'handOff' }>;
type MoneyRequest = Extract<AmountRequest, { type: 'money' }>;

function tradeSpec(s: GameState, { action, good }: TradeRequest): AmountSpec {
  const name = goodById(good).name.toLowerCase();
  const price = s.prices[good] ?? 0;
  const selling = sellPrice(s, good) ?? 0;
  const total = (n: number) => `Total ${money(n * price)}`;
  const move = (qty: number): Move => ({ type: action, good, qty });
  switch (action) {
    case 'buy': return { title: `Buy ${name}`, verb: 'Buy', max: maxBuy(s, good), line: `${money(price)} each. You can carry ${room(s)} more.`, total, move };
    case 'sell': return { title: `Sell ${name}`, verb: 'Sell', max: s.bag[good], line: `${money(selling)} each. You paid ${money(s.paid[good])}.`, total: n => `Total ${money(n * selling)}`, move };
    case 'drop': return {
      title: `Drop ${name}`, verb: 'Drop', max: s.bag[good], move, total: n => `${n} of ${s.bag[good]}`,
      line: 'Nobody is buying here. Dropping it frees up space, but you get nothing.',
    };
  }
}

function moneySpec(s: GameState, { kind }: MoneyRequest): AmountSpec {
  const base = { max: moneyMax(s, kind), total: money, move: (amount: number): Move => ({ type: 'money', kind, amount }) };
  const terms = inTrouble(s) ? "You're already in deep, so more money won't buy you more time." : `His goons stay away for ${GOONS.grace} days after a new loan.`;
  switch (kind) {
    case 'repay': return { ...base, title: `Pay ${SHARK}`, verb: 'Pay', line: `You owe ${money(s.debt)}.` };
    case 'borrow': return { ...base, title: `Borrow from ${SHARK}`, verb: 'Borrow', line: `He'll let you owe up to ${money(RULES.debtLimit)}. ${terms}` };
    case 'deposit': return { ...base, title: 'Deposit', verb: 'Deposit', line: `You're holding ${money(s.cash)}.` };
    case 'withdraw': return { ...base, title: 'Withdraw', verb: 'Withdraw', line: `You have ${money(s.bank)} in the bank.` };
  }
}

function stashSpec(s: GameState, { dir, good }: StashRequest): AmountSpec {
  const name = goodById(good).name.toLowerCase();
  const leaving = dir === 'in';
  const max = stashMax(s, good, dir);
  return {
    title: leaving ? `Leave ${name}` : `Take ${name}`,
    verb: leaving ? 'Leave' : 'Take',
    line: leaving ? `You have ${s.bag[good]} on you.${isEndless(s) ? ` There's room for ${stashRoom(s)} in the stash.` : ''}` : `You have ${s.stash[good]} stashed, and room for ${room(s)} more in your coat.`,
    max,
    total: n => `${n} of ${max}`,
    move: qty => ({ type: 'stash', good, dir, qty }),
  };
}

function orderSpec(s: GameState, { good }: OrderRequest): AmountSpec {
  const deal = s.supplies[good]?.deal;
  const price = deal ? unitPrice(deal) : 0;
  const due = deal ? stillDue(deal) : 0;
  return {
    title: `Order ${supplierOf(good).unit}`, verb: 'Order', max: deal ? orderMax(s, deal) : 0,
    line: `${money(price)} each, delivered to your stash, which has room for ${stashRoom(s)}. ${due ? `You still have to buy ${due} this month.` : "You've bought enough for this month."}`,
    total: n => `Total ${money(n * price)}`,
    move: qty => ({ type: 'order', good, qty }),
  };
}

function handOffSpec(s: GameState, { id }: HandOffRequest): AmountSpec {
  const runner = findRunner(s, id);
  const good = runner?.post?.good ?? 'coke';
  const max = runner ? handOffMax(s, runner) : 0;
  return {
    title: `Hand over ${goodById(good).name.toLowerCase()}`, verb: 'Hand over', max,
    line: `You have ${s.bag[good]} on you, and ${runner?.name} can take ${max} more.`,
    total: n => `${n} of ${max}`,
    move: qty => ({ type: 'handOff', id, qty }),
  };
}

export function amountSpec(s: GameState, request: AmountRequest): AmountSpec {
  switch (request.type) {
    case 'trade': return tradeSpec(s, request);
    case 'money': return moneySpec(s, request);
    case 'handOff': return handOffSpec(s, request);
    case 'order': return orderSpec(s, request);
    case 'moveStash': return stashSpec(s, request);
  }
}
