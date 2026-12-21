import { SUPPLY } from '../config/suppliers';
import type { GameState, GoodId } from '../types';

/** Adds to today's sales and forgets anything more than a month old. */
export function logSales(s: GameState, good: GoodId, units: number, made: number) {
  if (!units) return;
  s.salesLog.days = s.salesLog.days.filter(d => isRecent(s, d.day));
  const today = s.salesLog.days.find(d => d.day === s.day && d.good === good);
  if (today) {
    today.units += units;
    today.made += made;
  } else s.salesLog.days.push({ day: s.day, good, units, made });
}

const isRecent = (s: GameState, day: number) => day > s.day - SUPPLY.month;

export interface SalesSummary {
  /** Sold in the last month. */
  recent: number;
  /** First day the recent number covers, or null if it covers the whole month (or the whole game). */
  countedFrom: number | null;
  /** Sold in an average month, over the whole game. */
  average: number;
  /** What buyers paid for each one in the last month, or null if none sold. */
  price: number | null;
}

/** How much of a drug you move, to compare with what a supplier wants you to promise. */
export function salesSummary(s: GameState, good: GoodId): SalesSummary {
  const days = s.salesLog.days.filter(d => d.good === good && isRecent(s, d.day));
  const recent = days.reduce((sum, d) => sum + d.units, 0);
  const made = days.reduce((sum, d) => sum + d.made, 0);
  const { since } = s.salesLog;
  return {
    recent,
    countedFrom: since > 1 && isRecent(s, since - 1) ? since : null,
    average: Math.round(s.record.sold[good] * SUPPLY.month / Math.max(s.day, SUPPLY.month)),
    price: recent ? Math.round(made / recent) : null,
  };
}
