import { expect, test } from 'vitest';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import type { GameState, Notice } from '../src/game/types';

/** Rides the train on many seeds and collects what happened. */
function rides(more: Partial<GameState>): { before: GameState; after: GameState; notice: Notice }[] {
  return Array.from({ length: 400 }, (_, seed) => ({ ...newGame(30, seed), debt: 0, ...more })).flatMap(before => {
    const after = applyMove(before, { type: 'travel', to: 'harlem' })!;
    return after.notices.map(notice => ({ before, after, notice }));
  });
}

test('notices match what really happened', () => {
  const all = rides({ cash: 10000 });
  expect(new Set(all.map(r => r.notice.type))).toEqual(new Set(['mugged', 'found']));
  for (const { before, after, notice } of all) {
    if (notice.type === 'mugged') expect(before.cash - after.cash).toBe(notice.lost);
    if (notice.type === 'found') expect(after.bag[notice.good]).toBe(notice.count);
  }
});

test('notices only cover the last move', () => {
  const { after } = rides({ cash: 10000 }).find(r => !r.after.pending.length)!;
  expect(applyMove(after, { type: 'buy', good: (Object.keys(after.prices) as (keyof typeof after.prices)[]).find(id => after.prices[id]! < after.cash)!, qty: 1 })?.notices).toEqual([]);
});
