import { expect, test } from 'vitest';
import { BODEGA } from '../src/game/config/bodegas';
import type { Hurt } from '../src/game/config/rat';
import { WRONGED } from '../src/game/config/wronged';
import { applyMove } from '../src/game/moves';
import { needsAction } from '../src/game/needsAction';
import { newGame } from '../src/game/newGame';
import { makeRightCost, wrongedDay } from '../src/game/town/wronged';
import type { GameState, SetUp } from '../src/game/types';
import { talent } from './people';

/** The word is it was Ramón. */
const accused = (culprit: SetUp['culprit']): GameState => {
  const s = newGame(0, 9);
  return {
    ...s, day: 10, at: 'harlem', cash: 2000000, debt: 0, stage: 'crew', rusk: { ...s.rusk, met: true, heard: true },
    muscle: [{ ...talent, id: 1, name: 'Brick', strength: 80, wage: 100, guards: null }],
    town: { ...s.town, setUp: { place: 'harlem', day: 9, loss: 400000, culprit, suspect: 'owner' } },
  };
};
const hurt = (s: GameState, how: Hurt = 'arm') => applyMove(s, { type: 'rat', action: 'hurt', how })!;
const many = (s: GameState, act: (s: GameState) => GameState) => Array.from({ length: 200 }, (_, i) => act({ ...structuredClone(s), rng: i * 7919 + 3 }));

test('only hurting the wrong person, and leaving him alive, needs making right', () => {
  const s = hurt(accused('rusk'));
  expect(s.town.wronged).toMatchObject({ place: 'harlem', how: 'arm', loss: 400000 });
  expect(s.notices.some(n => n.type === 'wrongPerson')).toBe(true);
  expect(needsAction(s)).toBe(true);
  expect(hurt(accused('owner')).town.wronged).toBeUndefined();
  expect(hurt(accused('rusk'), 'kill').town.wronged).toBeUndefined();
});

test('paying the bills settles it, and a gift does better', () => {
  const s = hurt(accused('rusk'));
  const bills = applyMove(s, { type: 'makeRight', how: 'bills' })!;
  const gift = applyMove(s, { type: 'makeRight', how: 'gift' })!;
  expect(s.cash - bills.cash).toBe(makeRightCost(s, 'bills'));
  expect(s.cash - gift.cash).toBe(makeRightCost(s, 'bills') * WRONGED.gift);
  expect(bills.town.wronged).toBeUndefined();
  expect(bills.town.bodegas!.harlem!.trust).toBe(BODEGA.trustStart);
  expect(gift.town.bodegas!.harlem!.trust).toBe(BODEGA.trustStart + WRONGED.giftTrust);
  expect(applyMove(bills, { type: 'makeRight', how: 'bills' })).toBeNull();
  expect(applyMove({ ...s, cash: 0, bank: 0 }, { type: 'makeRight', how: 'bills' })).toBeNull();
});

test('he may give you the real name, more often after a gift', () => {
  const s = hurt(accused('rusk'));
  const told = (how: 'bills' | 'gift') => many(s, g => applyMove(g, { type: 'makeRight', how })!).filter(g => g.town.setUp?.suspect === 'rusk').length;
  expect(told('bills')).toBeGreaterThan(0);
  expect(told('gift')).toBeGreaterThan(told('bills'));
});

test('leave it too long and he goes to the cops or to Rusk', () => {
  const s = hurt(accused('rusk'));
  const wait = (day: number) => many(s, g => { g.day = day; wrongedDay(g); return g; });
  expect(wait(s.town.wronged!.until - 1).every(g => g.town.wronged)).toBe(true);
  const after = wait(s.town.wronged!.until);
  expect(after.every(g => !g.town.wronged)).toBe(true);
  expect(after.some(g => g.stars > s.stars)).toBe(true);
  expect(after.some(g => g.rusk.mood < s.rusk.mood)).toBe(true);
  expect(after.some(g => g.stars === s.stars && g.rusk.mood === s.rusk.mood)).toBe(true);
});
