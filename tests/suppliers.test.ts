import { newStanding } from '../src/game/respect';
import { describe, expect, test } from 'vitest';
import { SUPPLIERS, supplierOf, termsOf } from '../src/game/config/suppliers';
import { applyMove, type Move } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { exitFee } from '../src/game/suppliers/deal';
import { countSales } from '../src/game/suppliers/sales';
import { supplyDay } from '../src/game/suppliers/supplyDay';
import type { GameState, GoodId, Runner, SupplyDeal } from '../src/game/types';
import { talent } from './people';

const runner = (id: number): Runner => ({ ...talent, id, name: `R${id}`, skill: 60, smarts: 100, share: 0.15, rep: 3, loyalty: 80, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0 });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 5), stage: 'crew', day: 40, cash: 2e7, debt: 0, stashSpace: 400, ...more });
const known = (good: GoodId, deal: Partial<SupplyDeal> | null = null): Partial<GameState> => ({
  supplies: { [good]: { good, war: null, awayUntil: 0, deal: deal && { good, size: 0, endsOn: 70, bought: 0, owed: 0, dealers: false, ...deal } } },
});
const play = (s: GameState, ...moves: Move[]) => moves.reduce((state, move) => {
  const next = applyMove(state, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
}, s);
/** Lets a day of supplier business go by. */
const wait = (s: GameState, day = s.day + 1) => {
  const next = { ...structuredClone(s), day, notices: [] };
  supplyDay(next);
  return next;
};

describe('getting the call', () => {
  test('selling 250 bricks brings the cartel, once', () => {
    const s = game({ record: { ...newGame(0, 1).record, sold: { ...emptyBag(), coke: 249 } } });
    expect(wait(s).supplies.coke).toBeUndefined();
    countSales(s, 'coke', 1, 0);
    const called = wait(s);
    expect(called.notices).toEqual([{ type: 'supplierCall', good: 'coke' }]);
    expect(wait(called).notices).toEqual([]);
  });

  test('every drug has a supplier, but only in endless games', () => {
    const sold = { coke: 1e4, heroin: 1e4, acid: 1e4, weed: 1e4, speed: 1e4, ludes: 1e4 };
    let s = game({ record: { ...newGame(0, 1).record, sold } });
    for (let i = 0; i < 6; i++) s = wait(s);
    expect(Object.keys(s.supplies)).toHaveLength(SUPPLIERS.length);
    expect(wait({ ...s, days: 90, supplies: {} }).supplies).toEqual({});
  });
});

describe('the deal', () => {
  test('orders cost the agreed price and go to the stash, as far as it has room', () => {
    const s = play(game(known('coke')), { type: 'signDeal', good: 'coke', size: 2 }, { type: 'order', good: 'coke', qty: 1e6 });
    expect([s.stash.coke, s.supplies.coke?.deal?.bought]).toEqual([400, 400]);
    expect(2e7 - s.cash).toBe(400 * termsOf('coke', 2).price);
    expect(applyMove(s, { type: 'order', good: 'coke', qty: 1 })).toBeNull();
  });

  test('the first order from each supplier comes the same day, and every one after that takes a day', () => {
    const buy = (good: GoodId): Move => ({ type: 'order', good, qty: 10 });
    const first = play(game({ supplies: { ...known('coke', {}).supplies, ...known('weed', {}).supplies } }), buy('coke'));
    expect([first.day, first.stash.coke]).toEqual([40, 10]);
    const second = play(first, buy('coke'));
    expect([second.day, second.stash.coke, second.supplies.coke?.deal?.bought]).toEqual([41, 20, 20]);
    expect(play({ ...second, pending: [] }, buy('weed')).day).toBe(41);
  });

  test('a bigger deal is only open once the month is filled', () => {
    expect(applyMove(game(known('coke', { bought: 99 })), { type: 'signDeal', good: 'coke', size: 1 })).toBeNull();
    expect(play(game(known('coke', { bought: 100 })), { type: 'signDeal', good: 'coke', size: 1 }).supplies.coke?.deal?.size).toBe(1);
    expect(applyMove(game(known('coke', { size: 2, bought: 1000 })), { type: 'signDeal', good: 'coke', size: 0 })).toBeNull();
  });

  test('other dealers buy from the stash only when you let them', () => {
    const stock = { ...emptyBag(), coke: 200 };
    expect(wait(game({ ...known('coke', { size: 2 }), stash: stock })).stash.coke).toBe(200);
    const s = wait(game({ ...known('coke', { size: 2, dealers: true }), stash: stock }));
    expect(s.stash.coke).toBeLessThan(200);
    expect(s.cash).toBe(2e7 + s.report.dealers);
    expect(s.record.sold.coke).toBe(200 - s.stash.coke);
  });

  test('leaving costs the exit fee and they stay away for a while', () => {
    const s = game(known('coke', {}));
    const left = play(s, { type: 'buyOut', good: 'coke' });
    expect(s.cash - left.cash).toBe(exitFee(s.supplies.coke!.deal!));
    expect(applyMove(left, { type: 'signDeal', good: 'coke', size: 0 })).toBeNull();
    expect(applyMove({ ...s, cash: 1000 }, { type: 'buyOut', good: 'coke' })).toBeNull();
  });
});

describe('coming up short', () => {
  const short = (more: Partial<SupplyDeal> = {}, state: Partial<GameState> = {}) => wait(game({ ...known('coke', { bought: 40, ...more }), ...state }), 70);

  test('filling the order starts a new month with no trouble', () => {
    const s = short({ bought: 120 });
    expect(s.pending).toEqual([]);
    expect(s.supplies.coke?.deal).toMatchObject({ bought: 0, endsOn: 100 });
  });

  test('you can pay anyway', () => {
    const s = short();
    expect(s.pending).toEqual([{ type: 'supplyDue', good: 'coke', missing: 60 }]);
    const paid = play(s, { type: 'supplyDue', choice: 'pay' });
    expect([s.cash - paid.cash, paid.stash.coke, paid.pending.length]).toEqual([60 * termsOf('coke', 0).price, 0, 0]);
  });

  test('or owe it once, at a higher price', () => {
    const s = play(short(), { type: 'supplyDue', choice: 'makeUp' });
    expect(s.supplies.coke?.deal).toMatchObject({ owed: 60, bought: 0, endsOn: 100 });
    expect(applyMove(wait(s, 100), { type: 'supplyDue', choice: 'makeUp' })).toBeNull();
  });

  test('refusing starts a war that only money ends', () => {
    let s = play(short({}, { crew: [runner(1), runner(2)] }), { type: 'supplyDue', choice: 'refuse' });
    expect(s.supplies.coke).toMatchObject({ deal: null });
    expect(s.notices[0]).toMatchObject({ type: 'supplierHit' });
    const before = s.cash;
    const fee = s.supplies.coke!.war!.fee;
    s = play({ ...s, pending: [] }, { type: 'buyOut', good: 'coke' });
    expect([before - s.cash, s.supplies.coke?.war]).toEqual([fee, null]);
  });
});

test('the crew and the street hate the militia', () => {
  const s = play(game({ ...known('acid'), crew: [runner(1)], standing: newStanding(5) }), { type: 'signDeal', good: 'acid', size: 0 });
  expect([s.respect, s.crew[0].loyalty]).toEqual([4, 65]);
  expect(supplierOf('acid').shameful).toBe(true);
});

test('what you paid follows the product out of the stash', () => {
  const s = play(game({ at: 'bronx', stash: { ...emptyBag(), coke: 50 }, stashPaid: { ...emptyBag(), coke: 9000 } }), { type: 'stash', good: 'coke', dir: 'out', qty: 20 });
  expect([s.bag.coke, s.paid.coke]).toEqual([20, 9000]);
});

test('saves from before suppliers still load', () => {
  const state: Partial<GameState> = game({ stash: { ...emptyBag(), weed: 55 } });
  for (const key of ['supplies', 'stashSpace', 'stashPaid', 'report'] as const) delete state[key];
  const run = restoreRun({ rules: 4, seed: 5, days: 0, moves: [], state });
  expect(run?.state).toMatchObject({ supplies: {}, stashSpace: 80, report: { dealers: 0 } });
  expect(applyMove(run!.state, { type: 'travel', to: 'harlem' })).not.toBeNull();
});
