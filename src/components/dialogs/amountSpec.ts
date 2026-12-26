import { goodById } from '../../game/config/goods';
import { GOONS } from '../../game/config/goons';
import { SHARK } from '../../game/config/people';
import { RULES } from '../../game/config/rules';
import { supplierOf } from '../../game/config/suppliers';
import { findRunner } from '../../game/crew/members';
import { handOffMax } from '../../game/crew/posts';
import { companyById } from '../../game/config/wall';
import { money, moneyCents } from '../../game/format';
import { inTrouble, moneyMax, stashMax } from '../../game/homeBase';
import type { Move } from '../../game/moves';
import { isEndless, maxBuy, room, sellPrice, stashRoom } from '../../game/selectors';
import { orderMax, stillDue, unitPrice } from '../../game/suppliers/deal';
import { orderTakesDay } from '../../game/suppliers/order';
import { stockPrice } from '../../game/wall/stocks';
import { buyCost, maxSell, maxShares, saleValue } from '../../game/wall/trading';
import type { GameState } from '../../game/types';
import { bodegaAt, bodegaFee, bodegaMax, roomLeft } from '../../game/town/bodegas';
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
type StockRequest = Extract<AmountRequest, { type: 'stock' }>;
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

function bodegaSpec(s: GameState, { dir, good }: Extract<AmountRequest, { type: 'bodegaMove' }>): AmountSpec {
  const name = goodById(good).name.toLowerCase();
  const leaving = dir === 'in';
  const max = bodegaMax(s, good, dir);
  const b = bodegaAt(s);
  return {
    title: leaving ? `Leave ${name}` : `Take ${name}`,
    verb: leaving ? 'Leave' : 'Take',
    line: leaving ? `You have ${s.bag[good]} on you, and there's room for ${roomLeft(b)} in the back.` : `${b.stock[good]} in the back, and room for ${room(s)} more in your coat.`,
    max,
    total: n => (leaving ? `His cut is ${money(bodegaFee(s, good, n))}` : `${n} of ${b.stock[good]}`),
    move: qty => ({ type: 'bodega', good, dir, qty }),
  };
}

function orderSpec(s: GameState, { good }: OrderRequest): AmountSpec {
  const deal = s.supplies[good]?.deal;
  const price = deal ? unitPrice(deal) : 0;
  const due = deal ? stillDue(deal) : 0;
  return {
    title: `Order ${supplierOf(good).unit}`, verb: 'Order', max: deal ? orderMax(s, deal) : 0,
    line: `${money(price)} each, delivered to your stash, which has room for ${stashRoom(s)}. ${due ? `You still have to buy ${due} this month.` : "You've bought enough for this month."} ${orderTakesDay(s, good) ? 'Delivery takes a day.' : 'Your first order comes today.'}`,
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

function stockSpec(s: GameState, { action, stock }: StockRequest): AmountSpec {
  const { name } = companyById(stock);
  const { shares, paid } = s.wall.stocks[stock];
  const price = moneyCents(stockPrice(s, stock));
  if (action === 'buy') return {
    title: `Buy ${name}`, verb: 'Buy', max: maxShares(s, stock),
    line: `${price} a share, and you have ${money(s.bank)} clean. Big orders push the price up as they go.`,
    total: n => { const cost = buyCost(s, stock, n); return `Total ${money(cost)}, ${moneyCents(cost / Math.max(1, n))} a share`; },
    move: qty => ({ type: 'buyStock', stock, qty }),
  };
  return {
    title: `Sell ${name}`, verb: 'Sell', max: maxSell(s, stock),
    line: `${price} a share. You have ${shares.toLocaleString('en-US')}, and paid ${moneyCents(paid)} each. Big orders push the price down as they go.`,
    total: n => { const value = saleValue(s, stock, n); return `Total ${money(value)}, ${value >= n * paid ? 'up' : 'down'} ${money(Math.abs(Math.round(value - n * paid)))}`; },
    move: qty => ({ type: 'sellStock', stock, qty }),
  };
}

export function amountSpec(s: GameState, request: AmountRequest): AmountSpec {
  switch (request.type) {
    case 'trade': return tradeSpec(s, request);
    case 'money': return moneySpec(s, request);
    case 'stock': return stockSpec(s, request);
    case 'handOff': return handOffSpec(s, request);
    case 'order': return orderSpec(s, request);
    case 'moveStash': return stashSpec(s, request);
    case 'bodegaMove': return bodegaSpec(s, request);
  }
}
