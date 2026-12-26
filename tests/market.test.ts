import { describe, expect, test } from 'vitest';
import { GOODS } from '../src/game/config/goods';
import { MARKET_NEWS, type NewsKind } from '../src/game/config/marketEvents';
import { dailyGoal, dailySales } from '../src/game/crew/posts';
import { rollPrices } from '../src/game/market';
import { applyMove } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { customers, marketPrice, priceLevel, whyPrice } from '../src/game/supplyDemand';
import type { GameState, Runner } from '../src/game/types';
import { talent } from './people';

const CHANGE: Record<NewsKind, number> = { shortage: 0.35, flood: 3, craze: 2, scare: 0.35 };
const game = (more: Partial<GameState> = {}, days: 0 | 90 = 0): GameState => ({ ...newGame(days, 5), day: 20, cash: 1e7, debt: 0, space: 5000, ...more });
const during = (kind: NewsKind, left = 3) => game({ market: { events: [{ id: `coke-${kind}-0`, change: CHANGE[kind], days: 3, left }], glut: emptyBag() } });
const izzy: Runner = { ...talent, id: 1, name: 'Izzy', skill: 60, smarts: 100, share: 0.15, rep: 3, loyalty: 90, hiredOn: 1, reports: [], goals: [], skimmed: 0, post: { place: 'bronx', good: 'coke', stock: 50, paid: 9000 } };

test('every drug has news of every kind, each with its own id', () => {
  for (const { id } of GOODS) for (const kind of Object.keys(CHANGE)) expect(MARKET_NEWS.some(n => n.good === id && n.kind === kind)).toBe(true);
  expect(new Set(MARKET_NEWS.map(n => n.id)).size).toBe(MARKET_NEWS.length);
});

describe('news', () => {
  test('moves the price the right way, and says why', () => {
    for (const [kind, direction] of [['shortage', 'high'], ['craze', 'high'], ['flood', 'low'], ['scare', 'low']] as const) {
      const s = during(kind);
      expect(priceLevel(s, 'coke') > 1).toBe(direction === 'high');
      expect(whyPrice(s, 'coke')).toEqual({ direction, text: MARKET_NEWS.find(n => n.id === `coke-${kind}-0`)!.text });
      expect(priceLevel(s, 'weed')).toBe(1);
    }
  });

  test('fades day by day', () => {
    const levels = [3, 2, 1].map(left => priceLevel(during('craze', left), 'coke'));
    expect(levels).toEqual([...levels].sort((a, b) => b - a));
  });

  test('never gives a reason that disagrees with the price', () => {
    let s = game();
    for (let i = 0; i < 400; i++) {
      s = structuredClone(s);
      s.day++;
      rollPrices(s);
      for (const { id, min, max } of GOODS) {
        const price = s.prices[id];
        const why = whyPrice(s, id, price);
        if (price && why) expect(price > (min + max) / 2).toBe(why.direction === 'high');
        if (price && (price > max || price < min)) expect(why).not.toBeNull();
      }
    }
  });
});

describe('the crew', () => {
  test('sells more, for more, when a drug is in demand', () => {
    const [normal, craze, scare] = [game(), during('craze'), during('scare')];
    expect(dailySales(craze, izzy, izzy.post!)).toBeCloseTo(dailySales(normal, izzy, izzy.post!) * 2);
    expect(marketPrice(craze, 'coke')).toBe(marketPrice(normal, 'coke') * 2);
    expect(dailyGoal(craze, izzy, izzy.post!)).toBeGreaterThan(dailyGoal(normal, izzy, izzy.post!) * 3.9);
    expect(dailyGoal(scare, izzy, izzy.post!)).toBeLessThan(dailyGoal(normal, izzy, izzy.post!) * 0.2);
  });

  test('gets more customers when nobody else has any', () => {
    expect(customers(during('shortage'), 'coke')).toBeGreaterThan(1);
    expect(customers(during('flood'), 'coke')).toBeLessThan(1);
  });
});

test('selling a lot floods the city, and it wears off', () => {
  const s = applyMove(game({ prices: { coke: 20000 }, bag: { ...emptyBag(), coke: 900 } }), { type: 'sell', good: 'coke', qty: 900 })!;
  expect(s.market.glut.coke).toBe(1.5);
  expect(whyPrice(s, 'coke')?.text).toContain('the city is full of it');
  let later = s;
  for (let i = 0; i < 12; i++) {
    later = structuredClone(later);
    rollPrices(later);
  }
  expect(later.market.glut.coke).toBeLessThan(0.1);
  expect(applyMove(game({ prices: { coke: 20000 } }), { type: 'buy', good: 'coke', qty: 300 })!.market.glut.coke).toBe(-0.5);
});

test('the 30 and 90 day games keep their original prices, but still say why', () => {
  const s = game({ prices: { coke: 80000 }, flags: { coke: 'spike' } }, 90);
  expect(whyPrice(s, 'coke', 80000)).toEqual({ direction: 'high', text: 'Harbor bust. Cocaine prices are out of control.' });
  rollPrices(s);
  expect(s.market.events).toEqual([]);
});

test('older saves start with a calm market', () => {
  const old: Partial<GameState> = { ...game() };
  delete old.market;
  expect(restoreRun({ rules: 11, seed: 5, days: 0, moves: [], state: old })!.state.market).toEqual({ events: [], glut: emptyBag() });
});
