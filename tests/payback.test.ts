import { describe, expect, test } from 'vitest';
import { RESPECT } from '../src/game/config/respect';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { fightOdds, type PaybackChoice } from '../src/game/payback';
import type { GameState, Runner } from '../src/game/types';

const runner = (id: number): Runner => ({
  id, name: `Runner ${id}`, skill: 5, heat: 1, wage: 3000, loyalty: 50, hiredOn: 1, reports: [], goals: [], skimmed: 0, post: { place: 'park', good: 'acid', budget: 5000 },
});
const robbed = (seed: number, victim: number | null = null, crew: Runner[] = []): GameState => ({
  ...newGame(0, seed), cash: 1000, crew, pending: [{ type: 'robbery', victim, lost: 4000 }],
});
const answer = (s: GameState, choice: PaybackChoice) => applyMove(s, { type: 'robbery', choice })!;
const seeds = Array.from({ length: 60 }, (_, i) => i);

describe('after a robbery', () => {
  test('winning brings back the money and respect', () => {
    const results = seeds.map(seed => answer(robbed(seed), 'self'));
    const won = results.filter(s => s.cash === 5000);
    const lost = results.filter(s => s.cash === 1000);
    expect(won.length + lost.length).toBe(seeds.length);
    expect(won.length).toBeGreaterThan(0);
    expect(lost.length).toBeGreaterThan(0);
    for (const s of won) expect([s.respect, s.health]).toEqual([RESPECT.start + 1, 100]);
    for (const s of lost) expect([s.respect, s.health < 100]).toEqual([RESPECT.start, true]);
  });

  test('letting it go costs respect and hurts the runner', () => {
    const s = answer(robbed(1, 1, [runner(1)]), 'letGo');
    expect(s.respect).toBe(RESPECT.start - 1);
    expect(s.crew[0].loyalty).toBe(50 + RESPECT.leftHanging);
  });

  test('a runner gets their budget back, minus the cut', () => {
    const won = seeds.map(seed => answer(robbed(seed, 1, [runner(1), runner(2)]), 'crew')).find(s => s.respect > RESPECT.start)!;
    expect(won.crew[0].post?.budget).toBe(5000 + 4000 * (1 - RESPECT.crewCut));
    expect(won.cash).toBe(1000);
  });

  test('nobody can go after their own robber', () => {
    expect(applyMove(robbed(1, 1, [runner(1)]), { type: 'robbery', choice: 'crew' })).toBeNull();
  });
});

describe('during a mugging', () => {
  const mugged = (seed: number, more: Partial<GameState> = {}): GameState => ({ ...newGame(0, seed), cash: 5000, pending: [{ type: 'mugging', demand: 1500 }], ...more });

  test('fighting back keeps the money or costs health too', () => {
    const results = seeds.map(seed => applyMove(mugged(seed), { type: 'mugging', choice: 'fight' })!);
    const won = results.filter(s => s.respect > RESPECT.start);
    expect(won.length).toBeGreaterThan(0);
    expect(won.length).toBeLessThan(seeds.length);
    for (const s of results) expect([s.cash, s.health === 100]).toEqual(won.includes(s) ? [5000, true] : [3500, false]);
  });

  test('handing it over still leaves the choice to go after them', () => {
    const s = applyMove(mugged(1), { type: 'mugging', choice: 'handOver' })!;
    expect(s.cash).toBe(3500);
    expect(s.pending).toEqual([{ type: 'robbery', victim: null, lost: 1500 }]);
  });

  test('guns and a guard help', () => {
    const guard = { id: 9, name: 'Tank', strength: 5, wage: 0, guards: 'you' as const };
    expect(fightOdds(mugged(1, { guns: 1 }))).toBeGreaterThan(fightOdds(mugged(1)));
    expect(fightOdds(mugged(1, { guns: 3, muscle: [guard] }))).toBe(RESPECT.topOdds);
  });
});

test('respect fades back to normal, but never comes back on its own', () => {
  const ride = (respect: number) => applyMove({ ...newGame(0, 3), day: 40, respect, respectSince: 1 }, { type: 'travel', to: 'harlem' })!.respect;
  expect(ride(5)).toBe(4);
  expect(ride(RESPECT.start)).toBe(RESPECT.start);
  expect(ride(1)).toBe(1);
});
