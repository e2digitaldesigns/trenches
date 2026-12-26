import { expect, test } from 'vitest';
import { applyMove } from '../src/game/moves';
import { carried } from '../src/game/selectors';
import { newGame } from '../src/game/newGame';
import type { GameState } from '../src/game/types';

const found = (): GameState => Array.from({ length: 400 }, (_, seed) => applyMove({ ...newGame(0, seed), debt: 0 }, { type: 'travel', to: 'harlem' })!)
  .find(s => s.pending[0]?.type === 'foundBag')!;

test('in an endless game a bag you find stays put until you decide', () => {
  const s = found();
  const bag = s.pending[0];
  if (bag.type !== 'foundBag') throw new Error('No bag');
  expect(carried(s)).toBe(0);
  const left = applyMove(s, { type: 'foundBag', take: false })!;
  expect([carried(left), left.pending.length]).toEqual([0, s.pending.length - 1]);
  const took = applyMove(s, { type: 'foundBag', take: true })!;
  expect(took.bag[bag.good]).toBe(bag.count);
});

test('you can only take what fits', () => {
  const s = found();
  const bag = s.pending[0];
  if (bag.type !== 'foundBag') throw new Error('No bag');
  expect(carried(applyMove({ ...s, space: 1 }, { type: 'foundBag', take: true })!)).toBe(1);
  expect(applyMove({ ...s, space: 0 }, { type: 'foundBag', take: true })).toBeNull();
  expect(applyMove({ ...s, space: 0 }, { type: 'foundBag', take: false })).not.toBeNull();
});
