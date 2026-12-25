import { expect, test } from 'vitest';
import { BODEGA, BODEGAS } from '../src/game/config/bodegas';
import { TOWN } from '../src/game/config/town';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { causesIn } from '../src/game/config/causes';
import { giftScale } from '../src/game/gifts';
import { localRespect } from '../src/game/respect';
import { causeAsk, hasPull } from '../src/game/town/causes';
import { copHeat } from '../src/game/town/town';
import { hospitalQuote } from '../src/game/hospital';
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

test('a bulletproof vest raises your health limit to 150', () => {
  const s = applyMove(game(), { type: 'visit', spot: 'pawn', action: 'vest' })!;
  expect([s.town.vest, s.health, s.cash]).toEqual([true, 150, 50000 - TOWN.vest]);
  expect(applyMove(s, { type: 'visit', spot: 'pawn', action: 'vest' })).toBeNull();
});

test('a bodega holds product for a cut, and the cops can raid it', () => {
  const fresh: GameState = { ...game({ at: 'harlem' }), bag: { ...newGame(0, 9).bag, weed: 50 }, paid: { ...newGame(0, 9).paid, weed: 400 }, prices: { weed: 600 } };
  expect(applyMove(fresh, { type: 'bodega', good: 'weed', dir: 'in', qty: 50 })).toBeNull();
  const s0: GameState = { ...fresh, town: { ...fresh.town, bodegas: { harlem: { stock: newGame(0, 9).bag, paid: newGame(0, 9).paid, raidOn: 0, deal: true, room: 100, cut: BODEGA.fee } } } };
  const left = applyMove(s0, { type: 'bodega', good: 'weed', dir: 'in', qty: 50 })!;
  expect([left.bag.weed, left.town.bodegas?.harlem?.stock.weed, s0.cash - left.cash]).toEqual([0, 50, Math.round(50 * 600 * BODEGA.fee)]);
  expect(applyMove(left, { type: 'bodega', good: 'weed', dir: 'out', qty: 20 })!.bag.weed).toBe(20);
  const raided = Array.from({ length: 400 }, (_, i) => applyMove({ ...left, rng: i * 7919 + 5, stars: 5 }, { type: 'travel', to: 'park' })!)
    .filter(s => (s.town.bodegas?.harlem?.stock.weed ?? 0) === 0);
  expect(raided.length).toBeGreaterThan(0);
});

test('Rusk on the payroll warns you a day before a raid', () => {
  const s0: GameState = { ...game({ at: 'park', stars: 5, rusk: { ...newGame(0, 9).rusk, heard: true, met: true, owned: true, nextMeet: 999 } }) };
  s0.town = { ...s0.town, bodegas: { harlem: { stock: { ...newGame(0, 9).bag, weed: 30 }, paid: { ...newGame(0, 9).paid, weed: 400 }, raidOn: 0 } } };
  const warned = Array.from({ length: 400 }, (_, i) => applyMove({ ...s0, rng: i * 7919 + 5 }, { type: 'travel', to: 'midtown' })!)
    .filter(s => (s.town.bodegas?.harlem?.raidOn ?? 0) > 0);
  expect(warned.length).toBeGreaterThan(0);
  for (const s of warned) expect(s.town.bodegas?.harlem?.stock.weed).toBe(30);
});

test('backing the mayor makes the cops go easier everywhere', () => {
  const s0 = game({ at: 'midtown', cash: 500000 });
  const s = applyMove(s0, { type: 'give', cause: 'mayor', amount: causeAsk(s0, 'mayor') })!;
  expect(hasPull(s, 'bronx')).toBe(true);
  expect(hasPull(s, 'coney')).toBe(true);
  expect(s.town.backed?.mayor).toBe(causeAsk(s0, 'mayor'));
});

test('a hospital wing cuts bills; your name on it brings respect and heat', () => {
  const s0 = game({ at: 'harlem', cash: 2000000, health: 50 });
  const quiet = applyMove(s0, { type: 'visit', spot: 'hospital', action: 'quietWing' })!;
  expect(quiet.town.wing).toBe('quiet');
  expect(hospitalQuote(quiet).each).toBeLessThan(hospitalQuote(s0).each);
  expect(quiet.stars).toBe(s0.stars);
  const named = applyMove(s0, { type: 'visit', spot: 'hospital', action: 'namedWing' })!;
  expect(localRespect(named)).toBeGreaterThan(localRespect(s0));
  expect(named.irs.heat).toBeGreaterThan(s0.irs.heat);
  expect(named.stars).toBe(s0.stars + 1);
  expect(applyMove(named, { type: 'visit', spot: 'hospital', action: 'quietWing' })).toBeNull();
});

test('you have to make a deal with a bodega owner first, and haggling can work or drive him off', () => {
  const s0 = game({ at: 'harlem', cash: 100000 });
  const opened = applyMove(s0, { type: 'bodegaDeal', action: 'open', room: 75 })!;
  const talk = opened.town.bodegas!.harlem!.talk!;
  expect(talk.cut).toBe(BODEGAS.harlem!.cut);
  const took = applyMove(opened, { type: 'bodegaDeal', action: 'accept' })!;
  const b = took.town.bodegas!.harlem!;
  expect([b.deal, b.room, b.rent]).toEqual([true, 75, talk.rent]);
  expect(opened.cash - took.cash).toBe(talk.rent * BODEGA.upFront);
  // An offer at his own floor always lands; a silly one three times sends him away.
  const fair = applyMove(opened, { type: 'bodegaDeal', action: 'offer', rent: Math.ceil(talk.askRent * talk.floor / 100) * 100, cut: talk.askCut })!;
  expect(fair.town.bodegas!.harlem!.deal).toBe(true);
  let low = opened;
  for (let i = 0; i < BODEGA.tries; i++) low = applyMove(low, { type: 'bodegaDeal', action: 'offer', rent: 100, cut: 0 })!;
  expect(low.town.bodegas!.harlem!.talk).toBeUndefined();
  expect(low.town.bodegas!.harlem!.walkedUntil).toBeGreaterThan(low.day);
  expect(applyMove(low, { type: 'bodegaDeal', action: 'open', room: 75 })).toBeNull();
});

test('leaning on him with muscle is cheap but costs his trust, and missed rent can be paid from anywhere', () => {
  const s0 = game({ at: 'harlem', cash: 100000 });
  const opened = applyMove(s0, { type: 'bodegaDeal', action: 'open', room: 150 })!;
  expect(applyMove(opened, { type: 'bodegaDeal', action: 'lean' })).toBeNull();
  const withMuscle: GameState = { ...opened, stage: 'crew', muscle: [{ id: 1, name: 'Brick', strength: 4, wage: 100, guards: null } as GameState['muscle'][number]] };
  const leaned = applyMove(withMuscle, { type: 'bodegaDeal', action: 'lean' })!;
  const b = leaned.town.bodegas!.harlem!;
  expect(b.rent!).toBeLessThan(opened.town.bodegas!.harlem!.talk!.askRent);
  expect(b.trust!).toBeLessThan(BODEGA.trustStart);
  const broke: GameState = { ...leaned, cash: 0, bank: 0, at: 'park' };
  const missed = applyMove(broke, { type: 'travel', to: 'midtown' });
  let s = missed!;
  while (!(s.town.bodegas!.harlem!.owed)) s = applyMove({ ...s, pending: [], cash: 0, bank: 0 }, { type: 'travel', to: s.at === 'park' ? 'midtown' : 'park' })!;
  const owed = s.town.bodegas!.harlem!.owed!;
  const paid = applyMove({ ...s, pending: [], cash: owed }, { type: 'bodegaDeal', action: 'payOwed', place: 'harlem' })!;
  expect([paid.cash, paid.town.bodegas!.harlem!.owed]).toEqual([0, 0]);
});
