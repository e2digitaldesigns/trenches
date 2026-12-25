import { expect, test } from 'vitest';
import { TOWN } from '../src/game/config/town';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { localRespect } from '../src/game/respect';
import { fightOdds } from '../src/game/payback';
import type { GameState } from '../src/game/types';

const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 9), day: 10, cash: 50000, debt: 0, ...more });

test('training at the gym takes a day and money, and makes you tougher', () => {
  const s = game();
  const after = applyMove(s, { type: 'visit', spot: 'gym', action: 'train' })!;
  expect([after.town.toughness, after.day, s.cash - after.cash >= TOWN.trainPer]).toEqual([1, 11, true]);
  expect(fightOdds(after)).toBeGreaterThan(fightOdds(s));
});

test('places only work in their own borough', () => {
  expect(applyMove(game(), { type: 'visit', spot: 'church', action: 'give' })).toBeNull();
  expect(applyMove(game({ at: 'brooklyn' }), { type: 'visit', spot: 'gym', action: 'train' })).toBeNull();
});

test('giving to the church raises Brooklyn, and only every so often', () => {
  const s = applyMove(game({ at: 'brooklyn' }), { type: 'visit', spot: 'church', action: 'give' })!;
  expect(localRespect(s, 'brooklyn')).toBe(localRespect(game(), 'brooklyn') + 1);
  expect(applyMove(s, { type: 'visit', spot: 'church', action: 'give' })).toBeNull();
});

test('the pawn shop buys and sells guns', () => {
  const armed = applyMove(game(), { type: 'visit', spot: 'pawn', action: 'buyGun' })!;
  expect([armed.guns, armed.cash]).toEqual([1, 50000 - TOWN.gunBuy]);
  expect(applyMove(armed, { type: 'visit', spot: 'pawn', action: 'sellGun' })!.guns).toBe(0);
});

test('the barber tells you something', () => {
  const s = applyMove(game({ at: 'harlem' }), { type: 'visit', spot: 'barber', action: 'gossip' })!;
  expect(s.cash).toBe(50000 - TOWN.haircut);
  expect(s.log[0].text).toContain('barber');
});
