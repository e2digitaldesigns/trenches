import { expect, test } from 'vitest';
import { RUSK } from '../src/game/config/rusk';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { ruskCover } from '../src/game/rusk/rusk';
import type { GameState } from '../src/game/types';

const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 4), day: 10, cash: 80000, debt: 0, ...more });
const ride = (s: GameState, to: 'harlem' | 'park' = 'harlem') => {
  const next = applyMove(s, { type: 'travel', to } as Move);
  if (!next) throw new Error('travel refused');
  return { ...next, pending: next.pending.filter(p => p.type === 'rusk') };
};
function days(s: GameState, n: number): GameState {
  for (let i = 0; i < n && !s.pending.length; i++) s = ride(s, s.at === 'harlem' ? 'park' : 'harlem');
  return s;
}

test('Rusk only shows up after a stop by the regular cops and $50,000', () => {
  expect(days(game(), 8).pending).toEqual([]);
  expect(days(game({ cash: 20000, record: { ...newGame(0, 4).record, copStops: 1 } }), 8).pending).toEqual([]);
  const met = days(game({ record: { ...newGame(0, 4).record, copStops: 1 } }), 8);
  expect(met.pending[0]).toEqual({ type: 'rusk', scene: 'intro' });
});

test('putting him on the payroll costs money every payday and keeps runners safer', () => {
  const s: GameState = { ...game(), rusk: { ...newGame(0, 4).rusk, heard: true, met: true }, pending: [{ type: 'rusk', scene: 'intro' }] };
  const paid = applyMove(s, { type: 'rusk', choice: 'pay' })!;
  expect(paid.rusk.pay).toBeGreaterThanOrEqual(RUSK.payMin);
  expect(ruskCover(paid)).toBe(RUSK.coverPaid);
  expect(ruskCover(applyMove(paid, { type: 'ruskPay', paying: false })!)).toBe(1);
});

test('enough on him and he works for you', () => {
  const s: GameState = { ...game(), rusk: { ...newGame(0, 4).rusk, heard: true, met: true, leverage: 90 }, pending: [{ type: 'rusk', scene: 'flip' }] };
  const owned = applyMove(s, { type: 'rusk', choice: 'own' })!;
  expect(owned.rusk.owned).toBe(true);
  expect(ruskCover(owned)).toBe(RUSK.coverOwned);
});

test('an empty coat gets you stopped, not chased', () => {
  // With an empty coat, only being wanted gets you noticed.
  const stopped = Array.from({ length: 300 }, (_, i) => applyMove({ ...game(), stars: 3, rng: i * 7919 + 1, day: 20 }, { type: 'travel', to: 'harlem' })!)
    .filter(s => s.record.copStops > 0);
  expect(stopped.length).toBeGreaterThan(0);
  for (const s of stopped) expect([s.stars, s.pending.some(p => p.type === 'cops')]).toEqual([3, false]);
});

test('a missed payment can be made up later', () => {
  const s: GameState = { ...game({ cash: 0, bank: 0 }), rusk: { ...newGame(0, 4).rusk, heard: true, met: true, pay: 5000, mood: 50, owed: 5000 } };
  expect(applyMove(s, { type: 'ruskPay', paying: true, late: true })).toBeNull();
  const paid = applyMove({ ...s, cash: 9000 }, { type: 'ruskPay', paying: true, late: true })!;
  expect(paid.cash).toBe(4000);
  expect(paid.rusk.owed).toBe(0);
  expect(paid.rusk.mood).toBe(60);
});

test('an envelope calms an angry Rusk', () => {
  const s: GameState = { ...game({ cash: 100000 }), rusk: { ...newGame(0, 4).rusk, heard: true, met: true, pay: 5000, mood: 10 } };
  const made = applyMove(s, { type: 'ruskPay', paying: true, makeUp: true })!;
  expect([made.cash, made.rusk.mood]).toEqual([95000, RUSK.starMood]);
  expect(applyMove(made, { type: 'ruskPay', paying: true, makeUp: true })).toBeNull();
  expect(applyMove({ ...s, rusk: { ...s.rusk, mood: 80 } }, { type: 'ruskPay', paying: true, makeUp: true })).toBeNull();
});

test('you pay Rusk only for what you pick, haggle, and a paid-off Rusk asks no favors', () => {
  const s: GameState = { ...game({ cash: 900000, stage: 'crew' }), pending: [], rusk: { ...newGame(0, 4).rusk, heard: true, met: true, mood: 60, leverage: 30 } };
  const asked = applyMove(s, { type: 'ruskDeal', action: 'ask', services: ['warnings', 'noFavors'] })!;
  const { ask, floor } = asked.rusk.talk!;
  const deal = applyMove(asked, { type: 'ruskDeal', action: 'offer', amount: Math.ceil(ask * floor / 100) * 100 })!;
  expect(deal.rusk.services).toEqual(['warnings', 'noFavors']);
  expect(ruskCover(deal)).toBe(1);
  // With no favors, his meetings never ask for one.
  for (let i = 0; i < 40; i++) {
    const met = days({ ...deal, rng: i * 7919 + 1, rusk: { ...deal.rusk, nextMeet: deal.day + 1 } }, 2);
    for (const p of met.pending) if (p.type === 'rusk') expect(['holdBag', 'promotion', 'double', 'ratCrew']).not.toContain(p.scene);
  }
});

test('a day you meet a paid Rusk is a day without the regular cops', () => {
  const bag = { ...newGame(0, 4).bag, weed: 60 };
  const rideWith = (pay: number, i: number) => applyMove({
    ...game({ stars: 4, bag, rng: i * 7919 + 1 }), rusk: { ...newGame(0, 4).rusk, heard: true, met: true, mood: 60, pay, nextMeet: 11 },
  }, { type: 'travel', to: 'harlem' })!;
  const both = (pay: number) => Array.from({ length: 200 }, (_, i) => rideWith(pay, i).pending)
    .filter(p => p.some(x => x.type === 'rusk') && p.some(x => x.type === 'cops')).length;
  expect(both(0)).toBeGreaterThan(0);
  expect(both(5000)).toBe(0);
});

test('putting Rusk on the payroll calls off cops already waiting that day', () => {
  const s: GameState = {
    ...game(), rusk: { ...newGame(0, 4).rusk, heard: true, met: true },
    pending: [{ type: 'rusk', scene: 'intro' }, { type: 'cops', dirty: false, deputies: 2, note: '', fired: false, refused: false }],
  };
  expect(applyMove(s, { type: 'rusk', choice: 'pay' })!.pending).toEqual([]);
  expect(applyMove(s, { type: 'rusk', choice: 'dumb' })!.pending.map(p => p.type)).toEqual(['cops']);
});

test('a dead Rusk stays dead', () => {
  const rusk = { ...newGame(0, 4).rusk, heard: true, met: true, dead: true, mood: 0, owned: true, owed: 5000, coverUntil: 99 };
  const stash = { ...newGame(0, 4).stash, weed: 500 };
  for (let i = 0; i < 100; i++) {
    const s = game({ rusk, stash, stashSpace: 1000, at: 'midtown', rng: i * 7919 + 1 });
    for (const move of [{ type: 'visit', spot: 'diner', action: 'meet' }, { type: 'ruskPay', paying: true }, { type: 'ruskPay', paying: true, late: true }, { type: 'ruskPay', paying: true, makeUp: true }] as Move[]) expect(applyMove(s, move)).toBeNull();
    const next = applyMove(s, { type: 'travel', to: 'harlem' })!;
    expect(next.pending.some(p => p.type === 'rusk')).toBe(false);
    expect(next.notices.some(n => n.type === 'raid')).toBe(false);
    expect(next.stash.weed).toBe(500);
    expect([next.rusk.owned, next.rusk.owed, ruskCover(next)]).toEqual([false, 0, 1]);
  }
});
