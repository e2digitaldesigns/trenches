import { PLACES } from './config/places';
import type { GameState, GoodId, PlaceId, PriceSeen } from './types';

/** Days the trend looks back. */
export const TREND_DAYS = 30;

export interface PlacePrices {
  place: PlaceId;
  last: PriceSeen | null;
  low: number | null;
  high: number | null;
}

/** Prices you've seen for a drug in the last month, and what each borough looked like. */
export function priceTrend(s: GameState, good: GoodId) {
  const seen = (s.priceLog?.[good] ?? []).filter(p => p.day > s.day - TREND_DAYS);
  const prices = seen.map(p => p.price);
  const places: PlacePrices[] = PLACES.map(({ id }) => {
    const here = seen.filter(p => p.at === id).map(p => p.price);
    return {
      place: id,
      last: [...seen].reverse().find(p => p.at === id) ?? null,
      low: here.length ? Math.min(...here) : null,
      high: here.length ? Math.max(...here) : null,
    };
  });
  const average = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : null;
  return { seen, low: prices.length ? Math.min(...prices) : null, high: prices.length ? Math.max(...prices) : null, average, places };
}
