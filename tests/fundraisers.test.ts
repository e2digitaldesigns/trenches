import { newStanding } from '../src/game/respect';
import { describe, expect, test } from 'vitest';
import { FUNDRAISER_LIST } from '../src/game/config/fundraisers';
import { arrestChance } from '../src/game/crew/arrests';
import { dailySales } from '../src/game/crew/posts';
import { hospitalQuote } from '../src/game/hospital';
import { applyMove, type Move } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import { hasPerk } from '../src/game/perks';
import type { GameLength, GameState, PerkId, Runner } from '../src/game/types';
import { talent } from './people';

const posted: Runner = { ...talent, id: 1, name: 'Izzy', skill: 60, smarts: 60, share: 0.15, rep: 3, loyalty: 90, hiredOn: 1, post: { place: 'bronx', good: 'coke', stock: 100, paid: 9000 }, reports: [], goals: [], skimmed: 0 };
const game = (more: Partial<GameState> = {}, days: GameLength = 0): GameState => ({ ...newGame(days, 5), stage: 'crew', day: 20, cash: 100000, debt: 0, ...more });
const play = (s: GameState, move: Move) => {
  const next = applyMove(s, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
};
const donate = (id: PerkId, more: Partial<GameState> = {}) => play(game({ ...more, pending: [{ type: 'fundraiser', id, price: 5000 }] }), { type: 'fundraiser', yes: true });
/** One ride from the same state, many times over. */
const rides = (s: GameState, count = 600) => Array.from({ length: count }, (_, i) => play({ ...s, rng: i * 7919 }, { type: 'travel', to: s.at === 'harlem' ? 'midtown' : 'harlem' }));

describe('being asked', () => {
  test('happens now and then, only in endless games, and only for that neighborhood', () => {
    const asks = rides(game()).flatMap(s => s.pending.filter(p => p.type === 'fundraiser'));
    expect(asks.length).toBeGreaterThan(30);
    expect(asks.length).toBeLessThan(120);
    for (const ask of asks) {
      expect(FUNDRAISER_LIST.find(f => f.id === ask.id)?.places).toContain('harlem');
      expect(ask.price).toBeLessThanOrEqual(100000);
    }
    expect(rides(game({ stage: 'street' }, 90)).some(s => s.pending.some(p => p.type === 'fundraiser'))).toBe(false);
  });

  test('not before the crew stage, unless your bank and product add up to $250,000', () => {
    const asked = (more: Partial<GameState>) => rides(game({ stage: 'street', debt: 400000, ...more })).some(s => s.pending.some(p => p.type === 'fundraiser'));
    const paid = { ...emptyBag(), coke: 10000 };
    expect(asked({})).toBe(false);
    expect(asked({ bank: 240000 })).toBe(false);
    expect(asked({ bank: 250000 })).toBe(true);
    expect(asked({ stash: { ...emptyBag(), coke: 25 }, stashPaid: paid })).toBe(true);
    expect(asked({ bank: 125000, stash: { ...emptyBag(), coke: 12 }, stashPaid: paid })).toBe(false);
    expect(asked({ bank: 125000, stash: { ...emptyBag(), coke: 13 }, stashPaid: paid })).toBe(true);
  });

  test('not right after the last time, or for a perk you already have', () => {
    expect(rides(game({ nextAsk: 30 })).some(s => s.pending.some(p => p.type === 'fundraiser'))).toBe(false);
    expect(rides(game({ perks: { freeCare: 40 } })).some(s => s.pending.some(p => p.type === 'fundraiser' && p.id === 'freeCare'))).toBe(false);
  });

  test('saying no costs nothing', () => {
    const s = play(game({ pending: [{ type: 'fundraiser', id: 'party', price: 5000 }] }), { type: 'fundraiser', yes: false });
    expect([s.cash, s.perks, s.pending]).toEqual([100000, {}, []]);
  });
});

describe('perks', () => {
  test('last as long as promised, then end', () => {
    let s = donate('freeCare');
    expect([s.cash, s.record.donated, s.perks.freeCare]).toEqual([95000, 5000, 30]);
    for (let day = 21; day <= 31; day++) {
      s = { ...play({ ...s, pending: [], health: 100, bag: emptyBag(), stars: 0 }, { type: 'travel', to: day % 2 ? 'harlem' : 'midtown' }) };
      expect(hasPerk(s, 'freeCare')).toBe(day <= 30);
    }
  });

  test('the cancer wing makes the hospital free', () => {
    const s = play({ ...donate('freeCare', { at: 'harlem', health: 20 }), pending: [] }, { type: 'heal' });
    expect([s.health, s.cash]).toEqual([100, 95000]);
    expect(hospitalQuote(game({ health: 20 })).cost).toBeGreaterThan(0);
  });

  test('the police chief clears your stars and calls off the cops', () => {
    const s = donate('noCops', { stars: 5, crew: [posted], bag: { ...emptyBag(), weed: 100 } });
    expect([s.stars, arrestChance(s, posted)]).toEqual([0, 0]);
    expect(rides({ ...s, stars: 5 }).some(r => r.pending.some(p => p.type === 'cops' || p.type === 'arrest'))).toBe(false);
  });

  test('the school keeps robbers away', () => {
    expect(rides(donate('noRobberies', { respect: 0, standing: newStanding(0), crew: [posted] })).some(r => r.pending.some(p => p.type === 'mugging' || p.type === 'robbery'))).toBe(false);
  });

  test('the playground raises your respect and keeps it there', () => {
    const s = donate('respect', { respect: 6, standing: newStanding(6) });
    expect(s.respect).toBe(7);
    const old = newStanding(7);
    for (const local of Object.values(old)) local.since = -100;
    expect(rides({ ...s, standing: old }, 20).every(r => r.respect === 7)).toBe(true);
  });

  test('the block party raises what you sell for, not what you pay', () => {
    const s = { ...donate('party'), bag: { ...emptyBag(), coke: 1 }, prices: { coke: 20000 } };
    expect(play(s, { type: 'sell', good: 'coke', qty: 1 }).cash - s.cash).toBe(22000);
    expect(s.cash - play(s, { type: 'buy', good: 'coke', qty: 1 }).cash).toBe(20000);
  });

  test('fireworks help the runners', () => {
    const s = game({ crew: [posted] });
    expect(dailySales(donate('crewBoost', { crew: [posted] }), posted, posted.post!) / dailySales(s, posted, posted.post!)).toBeCloseTo(1.25, 3);
  });
});
