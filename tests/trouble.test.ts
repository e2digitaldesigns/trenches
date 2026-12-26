import { describe, expect, test } from 'vitest';
import { LOTS } from '../src/game/config/estate';
import { IRS } from '../src/game/config/trouble';
import { arrestChance } from '../src/game/crew/arrests';
import { controls } from '../src/game/estate/control';
import { rentToday } from '../src/game/estate/estateDay';
import { answerAudit, watchCleaning } from '../src/game/estate/irs';
import { rivalAsks, rivalMoves } from '../src/game/estate/rival';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import type { Audit, GameState, Guard, Property, Push, Runner } from '../src/game/types';
import { talent } from './people';

const building = (lot: string, more: Partial<Property> = {}): Property => ({ lot, paid: 1000000, push: 'normal', rent: 'fair', mood: 60, strikeUntil: 0, closedUntil: 0, burned: false, ...more });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 5), stage: 'estate', day: 60, cash: 1e6, bank: 1e7, debt: 0, cashFloor: 0, ...more });
const tank: Guard = { ...talent, id: 60, name: 'Tank', strength: 100, wage: 1, guards: null };
const play = (s: GameState, ...moves: Move[]) => moves.reduce((state, move) => {
  const next = applyMove(state, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
}, s);
const many = <T>(n: number, f: (rng: number) => T) => Array.from({ length: n }, (_, i) => f(i * 7919 + 1));

describe('the IRS', () => {
  const after = (push: Push, days: number, heat = 0) => {
    const s = game({ irs: { heat, met: true, nextVisit: 0 }, properties: [building('midtown2', { push })] });
    for (let i = 0; i < days; i++) watchCleaning(s, [{ lot: 'midtown2', amount: 50000 }]);
    return s.irs.heat;
  };
  test('climbs when you push hard and cools when you go easy', () => {
    expect(after('high', 20)).toBeGreaterThan(80);
    expect(after('normal', 60)).toBeLessThan(after('high', 20)); // a club is as bad as normal gets
    expect(after('normal', 60)).toBeLessThan(IRS.auditsAt + 20);
    expect(after('low', 40, 80)).toBeLessThan(20);
  });

  const audit: Audit = { type: 'audit', lot: 'midtown2', owed: 500000, note: '' };
  const audited = (more: Partial<GameState> = {}) => game({ irs: { heat: 60, met: true, nextVisit: 0 }, properties: [building('midtown2')], pending: [audit], ...more });

  test('paying or giving up the building cools her off', () => {
    const paid = play(audited(), { type: 'audit', choice: 'pay' });
    expect([paid.bank, paid.irs.heat, paid.books.today.taxes]).toEqual([9.5e6, 30, -500000]);
    const gone = play(audited(), { type: 'audit', choice: 'surrender' });
    expect([gone.bank, gone.irs.heat, gone.properties.length]).toEqual([1e7, 10, 0]);
    expect(applyMove(audited({ bank: 1000 }), { type: 'audit', choice: 'pay' })).toBeNull();
  });

  test('she can not be bribed, and only lets you try once', () => {
    const s = play(audited(), { type: 'audit', choice: 'bribe' });
    expect([s.irs.heat, s.pending.length, s.bank]).toEqual([85, 1, 1e7]);
    expect(applyMove(s, { type: 'audit', choice: 'bribe' })).toBeNull();
  });

  test('shredding works about half the time', () => {
    const results = many(200, rng => { const s = audited({ rng }); answerAudit(s, audit, 'shred'); return s; });
    const caught = results.filter(s => !s.properties.length);
    expect(caught.length).toBeGreaterThan(70);
    expect(caught.length).toBeLessThan(130);
    for (const s of caught) expect([s.irs.heat, s.stars]).toEqual([75, 1]);
  });

  test('she introduces herself before she audits anybody', () => {
    const s = play(game({ irs: { heat: 40, met: false, nextVisit: 0 }, properties: [building('bronx1')] }), { type: 'endDay' });
    expect(s.pending.map(p => p.type)).toContain('doyle');
    expect(play(s, { type: 'continue' }).irs.met).toBe(true);
  });
});

describe('running a neighborhood', () => {
  const harlem = ['harlem1', 'harlem2', 'harlem3'];
  test('takes three standing buildings', () => {
    const s = game({ properties: harlem.map(lot => building(lot)) });
    expect(controls(s, 'harlem')).toBe(true);
    s.properties[0].burned = true;
    expect(controls(s, 'harlem')).toBe(false);
  });

  test('raises rent and keeps your crew safer there', () => {
    const [few, all] = [harlem.slice(0, 2), harlem].map(lots => game({ properties: lots.map(lot => building(lot)) }));
    expect(rentToday(all, all.properties[1])).toBe(Math.round(rentToday(few, few.properties[1]) * 1.2));
    const izzy: Runner = { ...talent, id: 1, name: 'Izzy', skill: 60, smarts: 60, share: 0.15, rep: 3, loyalty: 90, hiredOn: 1, reports: [], goals: [], skimmed: 0, post: { place: 'harlem', good: 'acid', stock: 5, paid: 1 } };
    expect(arrestChance(all, izzy)).toBeCloseTo(arrestChance(few, izzy) / 2);
  });
});

describe('fires', () => {
  test('a burned building makes nothing until it is fixed', () => {
    const s = game({ properties: [building('bronx2', { burned: true })] });
    expect(rentToday(s, s.properties[0])).toBe(0);
    const fixed = play(s, { type: 'repair', lot: 'bronx2' });
    expect([fixed.bank, fixed.properties[0].burned, rentToday(fixed, fixed.properties[0])]).toEqual([1e7 - 250000, false, 0]);
    expect(rentToday({ ...fixed, day: 64 }, fixed.properties[0])).toBeGreaterThan(0);
  });
  test('a construction company halves the bill', () => {
    const s = game({ properties: [building('bronx2', { burned: true }), building('coney4')] });
    expect(1e7 - play(s, { type: 'repair', lot: 'bronx2' }).bank).toBe(125000);
  });
  test('ruins sell for less', () => {
    expect(play(game({ properties: [building('bronx2', { burned: true })] }), { type: 'sellLot', lot: 'bronx2' }).bank).toBe(1.04e7);
  });
});

describe('the rival', () => {
  test('buys where you do, and never what you own', () => {
    for (const s of many(300, rng => game({ rng, properties: [building('harlem1'), building('harlem2')] }))) {
      rivalMoves(s);
      for (const lot of s.rival.lots) expect(['harlem3', 'harlem4']).toContain(lot);
    }
  });
  test('sells for too much, and nobody can buy around him', () => {
    const s = game({ properties: [building('harlem1')], rival: { lots: ['harlem2'], leanAgain: 0 } });
    expect(applyMove(s, { type: 'buyLot', lot: 'harlem2' })).toBeNull();
    const after = play(s, { type: 'buyFromRival', lot: 'harlem2' });
    const lot = LOTS.find(l => l.id === 'harlem2')!;
    expect(1e7 - after.bank).toBe(rivalAsks(s, lot));
    expect([after.rival.lots, after.properties[1].paid]).toEqual([[], 540000]);
  });
  test('leaning on him frees the building or burns one of yours', () => {
    const s = game({ properties: [building('harlem1')], rival: { lots: ['harlem2'], leanAgain: 0 }, muscle: [tank] });
    const results = many(80, rng => play({ ...s, rng }, { type: 'leanOnRival', lot: 'harlem2' }));
    for (const r of results) expect(r.rival.lots.length ? r.properties[0].burned : !r.properties[0].burned).toBe(true);
    expect(results.filter(r => !r.rival.lots.length).length).toBeGreaterThan(50);
    expect(applyMove({ ...results[0], pending: [] }, { type: 'leanOnRival', lot: 'harlem2' })).toBeNull();
  });
});

describe('tenants', () => {
  const rented = (more: Partial<Property>, extra: Partial<GameState> = {}) => game({ properties: [building('bronx2', more)], ...extra });
  test('squeezing makes more money and enemies', () => {
    let s = play(rented({}), { type: 'setRent', lot: 'bronx2', rent: 'high' });
    expect(rentToday(s, s.properties[0])).toBe(16800);
    for (let i = 0; i < 10; i++) s = play({ ...s, pending: [] }, { type: 'endDay' });
    expect(s.properties[0].mood).toBe(30);
    expect(s.goodwill.bronx).toBeLessThan(0);
  });
  const strike = (choice: 'demands' | 'wait' | 'force') => play(rented({ mood: 5, rent: 'high' }, { muscle: [tank], pending: [{ type: 'strike', lot: 'bronx2' }] }), { type: 'strike', choice });
  test('each way of ending a strike costs something different', () => {
    const [demands, wait, force] = [strike('demands'), strike('wait'), strike('force')];
    expect([1e7 - demands.bank, demands.properties[0].rent, demands.goodwill.bronx]).toEqual([84000, 'fair', 10]);
    expect([wait.bank, rentToday(wait, wait.properties[0]), wait.properties[0].strikeUntil]).toEqual([1e7, 0, 66]);
    expect([force.stars, force.goodwill.bronx]).toEqual([1, -12]);
  });
});

test('saves from part 1 load with sensible buildings', () => {
  const state = game({ properties: [{ lot: 'bronx2', paid: 480000, push: 'high' } as Property] }) as unknown as Record<string, unknown>;
  for (const key of ['irs', 'rival', 'goodwill']) delete state[key];
  const run = restoreRun({ rules: 14, seed: 5, days: 0, moves: [], state })!;
  expect(run.state.properties[0]).toEqual(building('bronx2', { paid: 480000, push: 'high' }));
  expect(applyMove(run.state, { type: 'endDay' })).not.toBeNull();
});
