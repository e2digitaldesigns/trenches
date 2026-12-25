import { expect, test } from 'vitest';
import { TOWN } from '../src/game/config/town';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { causesIn } from '../src/game/config/causes';
import { giftScale } from '../src/game/gifts';
import { localRespect } from '../src/game/respect';
import { causeAsk, hasPull } from '../src/game/town/causes';
import { copHeat } from '../src/game/town/town';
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
  expect(applyMove(game(), { type: 'give', cause: 'brooklynChurch', amount: 5000 })).toBeNull();
  expect(applyMove(game({ at: 'brooklyn' }), { type: 'visit', spot: 'gym', action: 'train' })).toBeNull();
});

test('every borough has causes and an alderman to back', () => {
  for (const p of ['bronx', 'harlem', 'park', 'midtown', 'brooklyn', 'coney'] as const) {
    const here = causesIn(p);
    expect(here.length).toBeGreaterThanOrEqual(3);
    expect(here.some(c => c.gift === 'campaign')).toBe(true);
  }
});

test('giving what they ask raises respect, and only every so often', () => {
  const s0 = game({ at: 'brooklyn' });
  const s = applyMove(s0, { type: 'give', cause: 'brooklynChurch', amount: causeAsk(s0, 'brooklynChurch') })!;
  expect(localRespect(s, 'brooklyn')).toBe(localRespect(s0, 'brooklyn') + 1);
  expect(applyMove(s, { type: 'give', cause: 'brooklynChurch', amount: 5000 })).toBeNull();
});

test('a bigger gift buys more, but never more than double', () => {
  const asked = 10000;
  expect(giftScale(1000, asked)).toBeLessThan(0.1);
  expect(giftScale(5000, asked)).toBeLessThan(0.5);
  expect(giftScale(asked, asked)).toBe(1);
  expect(giftScale(asked * 3, asked)).toBeGreaterThan(1);
  expect(giftScale(asked * 1000, asked)).toBe(2);
});

test('backing the alderman makes the cops go easier in that borough', () => {
  const s0 = game();
  const s = applyMove(s0, { type: 'give', cause: 'bronxAlderman', amount: causeAsk(s0, 'bronxAlderman') })!;
  expect(hasPull(s, 'bronx')).toBe(true);
  expect(hasPull(s, 'harlem')).toBe(false);
  expect(copHeat(s)).toBeLessThan(copHeat(s0));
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
