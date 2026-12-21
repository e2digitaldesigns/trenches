import { expect, test } from 'vitest';
import { exposure } from '../src/game/crew/muscle';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import type { GameState, Guard, GuardPost } from '../src/game/types';

const guard = (id: number, guards: GuardPost = null): Guard => ({ id, name: `Guard ${id}`, strength: 5, wage: 1000, guards });
const game = (more: Partial<GameState>, seed = 1): GameState => ({ ...newGame(0, seed), stage: 'crew', debt: 0, cash: 50000, ...more });

test('a guard stops most muggings', () => {
  const muggings = (muscle: Guard[]) => Array.from({ length: 1500 }, (_, seed) => applyMove(game({ muscle }, seed), { type: 'travel', to: 'harlem' })!)
    .filter(s => s.pending.some(p => p.type === 'mugging')).length;
  const alone = muggings([]);
  expect(alone).toBeGreaterThan(80);
  expect(muggings([guard(1, 'you')])).toBeLessThan(alone * 0.25);
});

test('each person has one guard at a time', () => {
  const s = applyMove(game({ muscle: [guard(1, 'you'), guard(2)] }), { type: 'guard', id: 2, who: 'you' })!;
  expect(s.muscle.map(m => m.guards)).toEqual([null, 'you']);
  expect(applyMove(s, { type: 'guard', id: 1, who: 99 })).toBeNull();
});

test('a guard is free again when their runner leaves', () => {
  const runner = { id: 7, name: 'Izzy', skill: 1, heat: 1, wage: 1, loyalty: 50, hiredOn: 1, post: null, reports: [], skimmed: 0 };
  const s = game({ crew: [runner], muscle: [guard(1, 7)] });
  expect(exposure(s, 7)).toBeLessThan(0.1);
  expect(applyMove(s, { type: 'fire', id: 7 })!.muscle[0].guards).toBeNull();
});

test('muscle walks off when you miss payroll', () => {
  expect(applyMove(game({ cash: 10, muscle: [guard(1)] }), { type: 'travel', to: 'harlem' })!.muscle).toHaveLength(0);
});
