import { expect, test } from 'vitest';
import { carelessness, points } from '../src/game/crew/ratings';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import type { GameState } from '../src/game/types';

test('ratings count to 100, and formulas still count to 5', () => {
  expect([20, 60, 100].map(points)).toEqual([1, 3, 5]);
  // The smartest people get the least attention.
  expect([100, 60, 20].map(carelessness)).toEqual([1, 3, 5]);
});

test('a save from when ratings went to 5 keeps its whole crew, on the new scale', () => {
  const { ratedTo, ...fresh } = newGame(0, 7);
  expect(ratedTo).toBe(100);
  const old = {
    ...fresh, stage: 'crew', day: 40, lieutenant: 1,
    crew: [{ id: 1, name: 'Izzy', skill: 4, heat: 5, share: 0.175, rep: 3, loyalty: 80, hiredOn: 5, post: null, reports: [], goals: [], skimmed: 0 }],
    muscle: [{ id: 2, name: 'Tank', strength: 5, wage: 4000, guards: 'you' }], drivers: [{ id: 3, name: 'Dash', skill: 2, wage: 1300 }],
    lawyer: { id: 4, name: 'Ms. Tran', skill: 3, wage: 9000 }, consigliere: { id: 5, name: 'Mr. Osei', skill: 1, since: 3 },
  } as unknown as GameState;
  const run = { rules: 20, seed: 7, days: 0, moves: [], state: old };
  const once = restoreRun(run)!;
  const s = once.state;
  expect(s.crew[0]).toMatchObject({ id: 1, name: 'Izzy', skill: 80, smarts: 20, share: 0.175, loyalty: 80 });
  expect(s.crew[0]).not.toHaveProperty('heat');
  expect([s.muscle[0].strength, s.drivers[0].skill, s.consigliere?.skill, s.lieutenant]).toEqual([100, 40, 20, 1]);
  expect(restoreRun(once)!.state).toEqual(s); // opening it again changes nothing
});
