import { describe, expect, test } from 'vitest';
import { reviewRunner } from '../src/game/crew/review';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import type { GameState, Runner } from '../src/game/types';

const runner = (more: Partial<Runner> = {}): Runner => ({
  id: 1, name: 'Izzy', skill: 3, heat: 1, wage: 100, loyalty: 90, hiredOn: 1, skimmed: 0, reports: [], goals: [],
  post: { place: 'bronx', good: 'coke', budget: 100000, given: 100000 }, ...more,
});
const game = (r: Runner): GameState => ({ ...newGame(0, 5), stage: 'crew', day: 20, cash: 500000, debt: 0, crew: [r] });
const fixes = (more: Partial<Runner>) => reviewRunner(game(runner(more)), runner(more)).map(f => f.fix);

describe('why a runner is short', () => {
  test('nothing to say when they hit the goal', () => expect(fixes({ reports: [1000], goals: [1000] })).toEqual([]));
  test('a slow or bad day is explained, with nothing to fix', () => {
    expect(fixes({ reports: [600], goals: [1000] })).toEqual([undefined]);
    expect(fixes({ reports: [-600], goals: [1000] })).toEqual([undefined]);
  });
  test('less than any honest day points at the books', () => expect(fixes({ reports: [1100, 200], goals: [1000, 1000] })).toEqual(['checkBooks']));
  test('so does coming up short again and again', () => expect(fixes({ reports: [1000, 500, 500, 500], goals: [1000, 1000, 1000, 1000] })).toEqual(['checkBooks']));
  test('a shrunken budget asks for a top up', () => {
    const r = runner({ post: { place: 'bronx', good: 'coke', budget: 60000, given: 100000 } });
    expect(reviewRunner(game(r), r).map(f => f.fix)).toEqual(['topUp']);
    const s = applyMove(game(r), { type: 'assign', id: 1, place: 'bronx', good: 'coke', budget: 100000 })!;
    expect([s.cash, reviewRunner(s, s.crew[0])]).toEqual([460000, []]);
  });
  test('an unhappy runner needs a raise', () => expect(fixes({ loyalty: 30 })).toEqual(['raise']));

  test('an honest runner is never accused of a day only a thief would have', () => {
    let s = game(runner({ loyalty: 100 }));
    for (let i = 0; i < 300; i++) {
      s = applyMove({ ...s, crew: s.crew.map(r => ({ ...r, loyalty: 100 })), pending: [], health: 100, cash: 5e5, over: null }, { type: 'travel', to: i % 2 ? 'harlem' : 'midtown' })!;
      for (const r of s.crew) expect(reviewRunner(s, r).some(f => f.flag === 'Money looks missing')).toBe(false);
    }
  });
});

describe('checking the books', () => {
  test('always says what you found', () => {
    const clean = applyMove(game(runner({ reports: [500], goals: [1000] })), { type: 'checkBooks', id: 1 })!;
    expect(clean.notices[0]).toEqual({ type: 'booksClean', name: 'Izzy' });
    expect(clean.crew[0].reports).toEqual([]);
    const caught = applyMove(game(runner({ skimmed: 4000 })), { type: 'checkBooks', id: 1 })!;
    expect(caught.pending[0]).toEqual({ type: 'theft', runner: 1, amount: 4000 });
  });
});

test('older saves get a fresh history', () => {
  const old: Partial<Runner> = runner({ reports: [500] });
  delete old.goals;
  const run = restoreRun({ rules: 7, seed: 5, days: 0, moves: [], state: { ...game(runner()), crew: [old] } })!;
  expect(run.state.crew[0]).toMatchObject({ reports: [], goals: [] });
});
