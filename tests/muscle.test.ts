import { expect, test } from 'vitest';
import { buildMuscle, catchesLeft, exposure, guardsStop, muscleCut } from '../src/game/crew/muscle';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import type { GameState, Guard, GuardPost } from '../src/game/types';
import { talent } from './people';

const guard = (id: number, guards: GuardPost = null): Guard => ({ ...talent, id, name: `Guard ${id}`, strength: 100, wage: 1000, guards });
const game = (more: Partial<GameState>, seed = 1): GameState => ({ ...newGame(0, seed), stage: 'crew', debt: 0, cash: 50000, ...more });

test('a guard stops most muggings', () => {
  const muggings = (muscle: Guard[]) => Array.from({ length: 1500 }, (_, seed) => applyMove(game({ muscle, day: 20 }, seed), { type: 'travel', to: 'harlem' })!)
    .filter(s => s.pending.some(p => p.type === 'mugging')).length;
  const alone = muggings([]);
  expect(alone).toBeGreaterThan(80);
  expect(muggings([guard(1, 'you')])).toBeLessThan(alone * 0.25);
});

test('nobody mugs you in your first few days', () => {
  const mugged = Array.from({ length: 1500 }, (_, seed) => applyMove(game({}, seed), { type: 'travel', to: 'harlem' })!)
    .filter(s => s.pending.some(p => p.type === 'mugging' || p.type === 'robbery') || s.notices.some(n => n.type === 'mugged'));
  expect(mugged).toHaveLength(0);
});

test('one person can have up to three guards, and each one helps', () => {
  let s = game({ muscle: [1, 2, 3, 4].map(id => ({ ...guard(id), strength: 40 })) });
  const left = [exposure(s, 'you')];
  for (const id of [1, 2, 3]) {
    s = applyMove(s, { type: 'guard', id, who: 'you' })!;
    left.push(exposure(s, 'you'));
  }
  expect(left).toEqual([...left].sort((a, b) => b - a));
  expect(new Set(left).size).toBe(4);
  expect(applyMove(s, { type: 'guard', id: 4, who: 'you' })).toBeNull();
  expect(applyMove(s, { type: 'guard', id: 4, who: 99 })).toBeNull();
  expect(applyMove(s, { type: 'guard', id: 1, who: null })!.muscle[0].guards).toBeNull();
});

test('a guard is free again when their runner leaves', () => {
  const runner = { ...talent, id: 7, name: 'Izzy', skill: 20, smarts: 100, share: 0.15, rep: 3, loyalty: 50, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0 };
  const s = game({ crew: [runner], muscle: [guard(1, 7)] });
  expect(exposure(s, 7)).toBeLessThan(0.1);
  expect(applyMove(s, { type: 'fire', id: 7 })!.muscle[0].guards).toBeNull();
});

test('muscle walks off when you miss payroll', () => {
  expect(applyMove(game({ cash: 10, muscle: [guard(1)] }), { type: 'travel', to: 'harlem' })!.muscle).toHaveLength(0);
});

test('guards keep up to 10% of what they save, based on strength', () => {
  const weak = { ...guard(1, 'you'), strength: 20 };
  expect(muscleCut([], 10000)).toBe(0);
  expect(muscleCut([weak], 10000)).toBe(200);
  expect(muscleCut([guard(2)], 10000)).toBe(1000);
  expect(muscleCut([weak, guard(2), guard(3)], 10000)).toBe(1000); // they split it
});

test('stopping a robbery pays the guards and tells you about it', () => {
  const tries = Array.from({ length: 50 }, (_, i) => {
    const s = game({ rng: i * 7919, muscle: [guard(1, 'you')] });
    return { s, stopped: guardsStop(s, 'you', 10000) };
  });
  expect(tries.filter(t => t.stopped).length).toBeGreaterThan(40);
  for (const { s, stopped } of tries) expect([s.cash, s.notices.length]).toEqual(stopped ? [49000, 1] : [50000, 0]);
  expect(guardsStop(game({}), 'you', 10000)).toBe(false);
});

test('muscle takes its own cut after a robber or in a fight', () => {
  const muscle = [guard(1, 'you')];
  const won = (move: Parameters<typeof applyMove>[1], more: Partial<GameState>) => Array.from({ length: 30 }, (_, i) => applyMove(game({ rng: i * 7919, muscle, ...more }), move)!).find(s => s.notices.some(n => n.type === 'payback' && n.won))!;
  expect(won({ type: 'robbery', choice: 'crew' }, { pending: [{ type: 'robbery', victim: null, lost: 10000 }] }).cash).toBe(59000);
  expect(won({ type: 'mugging', choice: 'fight' }, { pending: [{ type: 'mugging', demand: 10000 }] }).cash).toBe(49000);
});

test('guards get stronger by catching robbers, up to 100, for the same wage', () => {
  const g = { ...guard(1, 'you'), strength: 60 };
  expect([buildMuscle([g]), g.strength, catchesLeft(g)]).toEqual(['', 60, 1]);
  expect(buildMuscle([g])).toContain('strength 80');
  expect([g.strength, catchesLeft(g), g.wage]).toEqual([80, 2, 1000]);
  buildMuscle([g]);
  buildMuscle([g]);
  expect([buildMuscle([g]), g.strength, catchesLeft(g)]).toEqual(['', 100, 0]);
});

test('stopping, chasing and fighting robbers all build muscle, and losing does not', () => {
  const muscle = [{ ...guard(1, 'you'), strength: 40, catches: 1 }];
  const seeds = Array.from({ length: 40 }, (_, i) => i * 7919);
  const stops = seeds.map(rng => {
    const s = game({ rng, muscle: structuredClone(muscle) });
    return { won: guardsStop(s, 'you', 10000), strength: s.muscle[0].strength };
  });
  const played = (move: Parameters<typeof applyMove>[1], pending: GameState['pending']) => seeds.map(rng => {
    const s = applyMove(game({ rng, muscle, pending }), move)!;
    return { won: s.notices.some(n => n.type === 'payback' && n.won), strength: s.muscle[0].strength };
  });
  const chases = played({ type: 'robbery', choice: 'crew' }, [{ type: 'robbery', victim: null, lost: 10000 }]);
  const fights = played({ type: 'mugging', choice: 'fight' }, [{ type: 'mugging', demand: 10000 }]);
  for (const results of [stops, chases, fights]) {
    expect(new Set(results.map(r => r.won)).size).toBe(2);
    for (const { won, strength } of results) expect(strength).toBe(won ? 60 : 40);
  }
});
