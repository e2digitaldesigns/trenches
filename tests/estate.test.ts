import { describe, expect, test } from 'vitest';
import { ESTATE } from '../src/game/config/estate';
import { STAGES } from '../src/game/config/stages';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { worth } from '../src/game/selectors';
import { checkStage } from '../src/game/stages';
import type { GameState, Property, Runner } from '../src/game/types';
import { talent } from './people';

const boss: Runner = { ...talent, id: 1, name: 'Izzy', skill: 60, smarts: 100, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0 };
const game = (more: Partial<GameState> = {}): GameState => ({
  ...newGame(0, 5), stage: 'estate', day: 40, cash: 1e6, bank: 0, debt: 0, crew: [boss], lieutenant: 1, cashFloor: 0, ...more,
});
const building = (lot: string, more: Partial<Property> = {}): Property => ({ lot, paid: 100000, push: 'normal', rent: 'fair', mood: 60, strikeUntil: 0, closedUntil: 0, burned: false, ...more });
const play = (s: GameState, ...moves: Move[]) => moves.reduce((state, move) => {
  const next = applyMove(state, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
}, s);

describe('opening the stage', () => {
  const ready = (more: Partial<GameState> = {}) => game({ stage: 'crew', cash: 1e6, bank: 5e6, ...more });

  test('keeps some of the bank clean and hands back the rest', () => {
    const s = ready();
    const before = worth(s);
    checkStage(s, STAGES);
    expect([s.stage, s.bank, worth(s)]).toEqual(['estate', ESTATE.cleanAtStart, before]);
  });

  test('takes a lieutenant', () => {
    const s = ready({ lieutenant: null });
    checkStage(s, STAGES);
    expect(s.stage).toBe('crew');
  });

  test('comes with one early tip about the bank', () => {
    const s = ready({ bank: 3e5 });
    checkStage(s, STAGES);
    checkStage(s, STAGES);
    expect(s.notices.filter(n => n.type === 'bankTip')).toHaveLength(1);
  });
});

describe('dirty and clean money', () => {
  test('only the very first laundromat takes cash', () => {
    const s = play(game(), { type: 'buyLot', lot: 'bronx1' });
    expect(s.cash).toBeLessThan(1e6);
    expect(applyMove(s, { type: 'buyLot', lot: 'harlem1' })).toBeNull();
    // Selling it doesn't bring the offer back, or cash could be cleaned for free.
    expect(applyMove(play(s, { type: 'sellLot', lot: 'bronx1' }), { type: 'buyLot', lot: 'harlem1' })).toBeNull();
    expect(applyMove(game(), { type: 'buyLot', lot: 'bronx2' })).toBeNull();
  });

  test('the bank stops taking deposits', () => {
    expect(applyMove(game({ at: 'bronx' }), { type: 'money', kind: 'deposit', amount: 100 })).toBeNull();
  });

  test('cleaning adds up, and never goes below the floor', () => {
    const start = game({ properties: [building('brooklyn1', { paid: 150000, push: 'high' })], cash: 260000, cashFloor: 250000, crew: [], lieutenant: null });
    const s = play(start, { type: 'endDay' });
    expect(s.report).toMatchObject({ rent: 1500, washed: 10000, cleaned: 6500 });
    expect([s.cash, s.bank, s.record.cleaned]).toEqual([250000, 8000, 8000]);
  });

  test('builders make everything else cheaper', () => {
    const price = (more: Partial<GameState>) => 9e6 - play(game({ bank: 9e6, ...more }), { type: 'buyLot', lot: 'brooklyn3' }).bank;
    expect(price({ properties: [building('coney4', { paid: 1, push: 'low' })] })).toBe(price({}) * 0.9);
  });
});

test('days in the office are safe, and the lieutenant runs your route', () => {
  for (let seed = 0; seed < 60; seed++) {
    const s = play(game({ rng: seed, stars: 5, muscle: [] }), { type: 'endDay' });
    expect(s.pending.filter(p => p.type === 'cops' || p.type === 'mugging')).toEqual([]);
    expect(s.report.route).toBeGreaterThan(0);
  }
});

test('stash space has to be bought in endless games only', () => {
  const holding = { at: 'bronx' as const, bag: { ...newGame(0, 1).bag, weed: 60 } };
  const s = game(holding);
  expect(applyMove(s, { type: 'stash', good: 'weed', dir: 'in', qty: 10 })).toBeNull();
  const more = play(s, { type: 'buyStashSpace' }, { type: 'stash', good: 'weed', dir: 'in', qty: 60 });
  expect([more.stash.weed, more.bag.weed, s.cash - more.cash]).toEqual([40, 20, 500]);
  expect(play({ ...newGame(30, 1), ...holding }, { type: 'stash', good: 'weed', dir: 'in', qty: 60 }).stash.weed).toBe(60);
});

test('with an office you can bank and send product to the stash from anywhere', () => {
  const s = game({ at: 'harlem', bank: 5e5, debt: 2000, stashSpace: 80, bag: { ...newGame(0, 1).bag, weed: 30 } });
  expect(play(s, { type: 'money', kind: 'withdraw', amount: 1e5 }).cash).toBe(1.1e6);
  expect(play(s, { type: 'money', kind: 'repay', amount: 2000 }).debt).toBe(0);
  const stashed = play(s, { type: 'stash', good: 'weed', dir: 'in', qty: 30 });
  expect(stashed.stash.weed).toBe(30);
  // Filling your coat takes being in the Bronx, and a day at the office puts you there.
  expect(applyMove(stashed, { type: 'stash', good: 'weed', dir: 'out', qty: 30 })).toBeNull();
  const next = play(stashed, { type: 'endDay' });
  expect(next.at).toBe('bronx');
  expect(play({ ...next, pending: [] }, { type: 'stash', good: 'weed', dir: 'out', qty: 30 }).bag.weed).toBe(30);
  // Before the office, all of it takes a trip to the Bronx.
  expect(applyMove({ ...s, stage: 'crew' }, { type: 'money', kind: 'withdraw', amount: 1e5 })).toBeNull();
  expect(applyMove({ ...s, stage: 'crew' }, { type: 'stash', good: 'weed', dir: 'in', qty: 30 })).toBeNull();
});
