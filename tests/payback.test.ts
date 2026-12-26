import { describe, expect, test } from 'vitest';
import { RESPECT } from '../src/game/config/respect';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { fightOdds, type PaybackChoice } from '../src/game/payback';
import { localRespect, newStanding, robberyRate } from '../src/game/respect';

/** Respect where it happened: the runner's corner, or wherever you are. */
const here = (s: GameState) => localRespect(s, s.crew[0]?.post?.place ?? s.at);
import type { GameState, Runner } from '../src/game/types';
import { talent } from './people';

const runner = (id: number): Runner => ({
  ...talent, id, name: `Runner ${id}`, skill: 100, smarts: 100, share: 0.15, rep: 3, loyalty: 50, hiredOn: 1, reports: [], goals: [], skimmed: 0, post: { place: 'park', good: 'acid', stock: 50, paid: 1000 },
});
const robbed = (seed: number, victim: number | null = null, crew: Runner[] = []): GameState => ({
  ...newGame(0, seed), cash: 1000, crew, pending: [victim === null ? { type: 'robbery', victim, lost: 4000 } : { type: 'robbery', victim, lost: 100000, good: 'acid', units: 40, cost: 1000 }],
});
const answer = (s: GameState, choice: PaybackChoice) => applyMove(s, { type: 'robbery', choice })!;
const seeds = Array.from({ length: 60 }, (_, i) => i);

describe('after a robbery', () => {
  test('winning brings back the money, and the thief', () => {
    const results = seeds.map(seed => answer(robbed(seed), 'self'));
    const won = results.filter(s => s.cash === 5000);
    const lost = results.filter(s => s.cash === 1000);
    expect(won.length + lost.length).toBe(seeds.length);
    expect(won.length).toBeGreaterThan(0);
    expect(lost.length).toBeGreaterThan(0);
    for (const s of won) expect([here(s), s.health, s.pending]).toEqual([RESPECT.start, 100, [{ type: 'caught', victim: null }]]);
    for (const s of lost) expect([here(s), s.health < 100]).toEqual([RESPECT.start, true]);
  });

  test('letting it go costs both of you your reputation', () => {
    const s = answer(robbed(1, 1, [runner(1)]), 'letGo');
    expect(here(s)).toBe(RESPECT.start - 1);
    expect([s.crew[0].loyalty, s.crew[0].rep]).toEqual([50 + RESPECT.leftHanging, 2]);
  });

  test('a runner gets their product back, minus the cut for whoever went', () => {
    const won = seeds.map(seed => answer(robbed(seed, 1, [runner(1), runner(2)]), 'crew')).find(s => s.pending.length)!;
    expect(won.crew[0].post?.stock).toBe(50 + 40 * (1 - RESPECT.crewCut));
    expect(won.cash).toBe(1000);
  });

  test('the runner can go and fix it, and failing costs you both', () => {
    const results = seeds.map(seed => answer(robbed(seed, 1, [runner(1)]), 'victim'));
    const [won, lost] = [results.find(s => s.pending.length)!, results.find(s => !s.pending.length)!];
    expect([won.crew[0].post?.stock, won.crew[0].rep, here(won)]).toEqual([90, 3, RESPECT.start]);
    expect([lost.crew[0].post?.stock, lost.crew[0].rep, here(lost)]).toEqual([50, 2, RESPECT.start - 1]);
  });

  test('making an example raises both reputations and scares off thieves', () => {
    const caught: GameState = { ...robbed(1, 1, [{ ...runner(1), loyalty: 0 }]), day: 20, stage: 'crew', pending: [{ type: 'caught', victim: 1 }] };
    const feared = applyMove(caught, { type: 'caught', choice: 'example' })!;
    expect([feared.crew[0].rep, here(feared), feared.stars, feared.scaredUntil]).toEqual([4, RESPECT.start + 1, 1, 20 + RESPECT.scaredDays]);
    expect(robberyRate(feared)).toBe(0);
    expect(robberyRate({ ...feared, day: feared.scaredUntil + 1 })).toBeGreaterThan(0);
    const walked = applyMove(caught, { type: 'caught', choice: 'letOff' })!;
    expect([walked.crew[0].rep, here(walked), walked.stars]).toEqual([3, RESPECT.start, 0]);
  });

  test('nobody can go after their own robber', () => {
    expect(applyMove(robbed(1, 1, [runner(1)]), { type: 'robbery', choice: 'crew' })).toBeNull();
  });
});

describe('during a mugging', () => {
  const mugged = (seed: number, more: Partial<GameState> = {}): GameState => ({ ...newGame(0, seed), cash: 5000, pending: [{ type: 'mugging', demand: 1500 }], ...more });

  test('fighting back keeps the money or costs health too', () => {
    const results = seeds.map(seed => applyMove(mugged(seed), { type: 'mugging', choice: 'fight' })!);
    const won = results.filter(s => here(s) > RESPECT.start);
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
    const guard = { ...talent, id: 9, name: 'Tank', strength: 100, wage: 0, guards: 'you' as const };
    expect(fightOdds(mugged(1, { guns: 1 }))).toBeGreaterThan(fightOdds(mugged(1)));
    expect(fightOdds(mugged(1, { guns: 3, muscle: [guard] }))).toBe(RESPECT.topOdds);
  });
});

test('respect fades back to normal, but never comes back on its own', () => {
  const ride = (respect: number) => applyMove({ ...newGame(0, 3), day: 40, respect, standing: newStanding(respect) }, { type: 'travel', to: 'harlem' })!.respect;
  expect(ride(8)).toBe(7);
  expect(ride(RESPECT.start)).toBe(RESPECT.start);
  expect(ride(1)).toBe(1);
});
