import { expect, test } from 'vitest';
import { RULES } from '../src/game/config/rules';
import { STU } from '../src/game/config/stu';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { debtLimit, debtRate } from '../src/game/stu';
import type { GameState } from '../src/game/types';

const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 2), day: 5, ...more });

test('paying Stu back fast makes you a good customer, with cheaper money', () => {
  const s = applyMove(game({ cash: 10000 }), { type: 'money', kind: 'repay', amount: 5500 })!;
  expect(s.stu.trust).toBeGreaterThanOrEqual(STU.goodAt);
  expect(debtRate(s)).toBe(STU.goodRate);
  expect(debtLimit(s)).toBeGreaterThan(RULES.debtLimit);
});

test('an angry Stu lends less and charges full price', () => {
  const angry = game({ stu: { trust: 10, borrowedOn: 0 } });
  expect(debtRate(angry)).toBe(RULES.debtRate);
  expect(debtLimit(angry)).toBeLessThan(RULES.debtLimit);
});

test('running from his goons makes him angrier', () => {
  const s: GameState = { ...game({ debt: 40000, cash: 100 }), pending: [{ type: 'goons', count: 2, note: '', fired: false }] };
  const after = Array.from({ length: 20 }, (_, i) => applyMove({ ...s, rng: i * 31 + 7 }, { type: 'goons', choice: 'run' })!);
  for (const a of after) expect(a.stu.trust).toBeLessThan(STU.start);
});

test('the 30-day game keeps the old terms', () => {
  const classic = { ...newGame(30, 2), stu: { trust: 100, borrowedOn: 0 } };
  expect([debtRate(classic), debtLimit(classic)]).toEqual([RULES.debtRate, RULES.debtLimit]);
});
