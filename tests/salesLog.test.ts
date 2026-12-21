import { expect, test } from 'vitest';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { countSales } from '../src/game/suppliers/sales';
import { salesSummary } from '../src/game/suppliers/salesLog';

test('adds up the last 30 days and forgets older sales', () => {
  const s = newGame(0, 5);
  countSales(s, 'coke', 60, 60 * 9000);
  s.day = 31;
  countSales(s, 'coke', 10, 10 * 15000);
  countSales(s, 'weed', 99, 99 * 400);
  s.day = 60;
  countSales(s, 'coke', 30, 30 * 11000);
  expect(salesSummary(s, 'coke')).toEqual({ recent: 40, countedFrom: null, average: 50, price: 12000 });
  expect(s.salesLog.days.some(d => d.day === 1)).toBe(false);
});

test('a drug you never sold has no price', () => {
  expect(salesSummary(newGame(0, 5), 'acid')).toEqual({ recent: 0, countedFrom: null, average: 0, price: null });
});

test('an older save counts from the day it was updated, until a month has gone by', () => {
  const run = structuredClone(startRun(0, 5));
  run.state.day = 90;
  run.state.record.sold.coke = 600;
  delete (run.state as Partial<typeof run.state>).salesLog;
  const s = restoreRun(run)!.state;
  countSales(s, 'coke', 12, 12 * 10000);
  expect(salesSummary(s, 'coke')).toEqual({ recent: 12, countedFrom: 90, average: 204, price: 10000 });
  s.day = 118;
  expect(salesSummary(s, 'coke').countedFrom).toBe(90);
  s.day = 119;
  expect(salesSummary(s, 'coke').countedFrom).toBe(null);
});
