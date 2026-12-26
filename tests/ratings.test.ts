import { expect, test } from 'vitest';
import { carelessness, points } from '../src/game/crew/ratings';
import { isClean, isDirty } from '../src/game/crew/lawyer';
import { rollTalent, scoutRead } from '../src/game/crew/talent';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import type { GameState } from '../src/game/types';

test('ratings count to 100, and formulas still count to 5', () => {
  expect([20, 60, 100].map(points)).toEqual([1, 3, 5]);
  // The smartest people get the least attention.
  expect([100, 60, 20].map(carelessness)).toEqual([1, 3, 5]);
});

test('a save from when ratings went to 5 keeps its whole crew, on the new scale', () => {
  const { ratedTo, lawyers, ...fresh } = newGame(0, 7);
  expect(lawyers).toEqual([]);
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
  // Everyone gets the ratings they never had, and nobody's best days are behind them.
  for (const [person, ability] of [[s.crew[0], 80], [s.muscle[0], 100], [s.drivers[0], 40]] as const) {
    expect(Math.min(person.smarts, person.nerve)).toBeGreaterThan(0);
    expect(person.potential).toBeGreaterThanOrEqual(ability);
  }
  expect(s.drivers[0].home).not.toBe('bronx');
  // 35 days on the job used to be enough to make lieutenant, so it still is.
  expect(s.crew[0].goodDays).toBe(17);
  // One lawyer became a list, and yours turns out to be neither clean nor dirty.
  expect(s.lawyers).toMatchObject([{ name: 'Ms. Tran', skill: 60, type: 'criminal' }]);
  expect(isClean(s.lawyers[0]) || isDirty(s.lawyers[0])).toBe(false);
  expect(s).not.toHaveProperty('lawyer');
  expect([s.muscle[0].strength, s.drivers[0].skill, s.consigliere?.skill, s.lieutenant]).toEqual([100, 40, 20, 1]);
  expect(restoreRun(once)!.state).toEqual(s); // opening it again changes nothing
});

test('potential is never below what someone already is, and the scout is sometimes wrong', () => {
  const people = Array.from({ length: 400 }, (_, i) => rollTalent({ rng: i * 7919 }, 60));
  for (const p of people) expect(Math.min(p.potential, p.scouted)).toBeGreaterThanOrEqual(60);
  const wrong = people.filter(p => p.scouted !== p.potential).length / people.length;
  expect(wrong).toBeGreaterThan(0.1);
  expect(wrong).toBeLessThan(0.35);
});

test('the scout talks about room to grow, not a number', () => {
  expect(scoutRead(60, { potential: 95, scouted: 95 })).toBe('High ceiling');
  expect(scoutRead(60, { potential: 72, scouted: 72 })).toBe('Some room to grow');
  expect(scoutRead(60, { potential: 62, scouted: 62 })).toBe('As good as they get');
  expect(scoutRead(70, { potential: 70, scouted: 100 })).toBe('As good as they get'); // by now you can tell
});
