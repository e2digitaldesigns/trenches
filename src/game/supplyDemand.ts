import { goodById, GOODS } from './config/goods';
import { CITY_SELLS, MARKET as M, MARKET_NEWS, newsById } from './config/marketEvents';
import { usualPrice } from './config/suppliers';
import { say } from './log';
import { between, chance, pick, spread } from './rng';
import type { GameState, GoodId, MarketEvent } from './types';

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

/** News fades as the days go by, so prices drift back instead of jumping. */
const strength = ({ change, left, days }: MarketEvent) => 1 + (change - 1) * (left / days);

const eventsFor = (s: GameState, good: GoodId) => s.market.events.filter(e => newsById(e.id)?.good === good);
const isSupply = ({ id }: MarketEvent) => ['shortage', 'flood'].includes(newsById(id)?.kind ?? '');

/** How much is around, where 1 is normal. What you sell adds to it, and what you buy takes away. */
export const supplyOf = (s: GameState, good: GoodId) =>
  eventsFor(s, good).filter(isSupply).reduce((n, e) => n * strength(e), 1) * (1 + s.market.glut[good] * M.glutWeight);
/** How many people want it, where 1 is normal. */
export const demandOf = (s: GameState, good: GoodId) => eventsFor(s, good).filter(e => !isSupply(e)).reduce((n, e) => n * strength(e), 1);

/** Where the price sits compared to the usual, before the day-to-day swings. */
export const priceLevel = (s: GameState, good: GoodId) => clamp(demandOf(s, good) / supplyOf(s, good), M.lowest, M.highest);
/** What the city is paying on average today. */
export const marketPrice = (s: GameState, good: GoodId) => Math.max(1, Math.round(usualPrice(good) * priceLevel(s, good)));
/** How many customers come to you, compared to normal. More want it when demand is up, and fewer dealers have it when supply is down. */
export const customers = (s: GameState, good: GoodId) => demandOf(s, good) * supplyOf(s, good) ** -M.competition;

/** Your own trading moves the market. Above zero is selling. */
export function tradeOnMarket(s: GameState, good: GoodId, sold: number) {
  s.market.glut[good] = clamp(s.market.glut[good] + sold / CITY_SELLS[good], M.glutMin, M.glutMax);
}

/** A new day: old news fades, your trading wears off, and now and then something happens. */
export function moveMarket(s: GameState) {
  for (const { id } of GOODS) s.market.glut[id] *= M.glutKept;
  for (const e of s.market.events) e.left--;
  for (const e of s.market.events.filter(over => over.left <= 0)) {
    const good = newsById(e.id)?.good;
    if (good) say(s, `The ${goodById(good).name.toLowerCase()} market is back to normal.`);
  }
  s.market.events = s.market.events.filter(e => e.left > 0);
  if (chance(s, M.newsChance)) breakNews(s);
}

function breakNews(s: GameState) {
  const busy = new Set(s.market.events.map(e => newsById(e.id)?.good));
  const item = pick(s, MARKET_NEWS.filter(n => !busy.has(n.good)));
  if (!item) return;
  const days = between(s, ...M.days);
  s.market.events.push({ id: item.id, change: spread(s, M[item.kind]), days, left: days });
  const up = item.kind === 'shortage' || item.kind === 'craze';
  say(s, `${item.text} Prices are ${up ? 'up' : 'down'}.`, up ? 'good' : 'bad');
}

export interface PriceReason {
  direction: 'high' | 'low';
  text: string;
}

/** Why a price is high or low, or null on an ordinary day. */
export function whyPrice(s: GameState, good: GoodId, price?: number): PriceReason | null {
  const { spike, crash, name } = goodById(good);
  const flag = s.flags[good];
  if (s.days) {
    if (!flag) return swingReason(s, good, price);
    return flag === 'spike' ? { direction: 'high', text: spike ?? '' } : { direction: 'low', text: crash ?? '' };
  }
  const level = priceLevel(s, good);
  // Fading news can lose to an ordinary swing, so the reason has to match what the price is doing.
  const fits = (direction: PriceReason['direction']) => (direction === 'high' ? (price ?? Infinity) > usualPrice(good) && level > 1 : (price ?? 0) < usualPrice(good) && level < 1);
  const drug = name.toLowerCase();
  const [event] = eventsFor(s, good);
  const item = event && newsById(event.id);
  const glut = s.market.glut[good];
  const reasons: PriceReason[] = [
    ...(item ? [{ direction: item.kind === 'shortage' || item.kind === 'craze' ? 'high' as const : 'low' as const, text: item.text }] : []),
    ...(glut > M.glutShows ? [{ direction: 'low' as const, text: `You've sold so much ${drug} that the city is full of it. Give it a few days.` }] : []),
    ...(glut < -M.glutShows ? [{ direction: 'high' as const, text: `You've bought up so much ${drug} that there isn't much left.` }] : []),
  ];
  return reasons.find(r => fits(r.direction)) ?? swingReason(s, good, price);
}

/** Small swings that no news explains. */
function swingReason(s: GameState, good: GoodId, price?: number): PriceReason | null {
  const { min, max, name } = goodById(good);
  if (!price) return null;
  const at = (price - min) / (max - min);
  const drug = name.toLowerCase();
  const pickOne = (lines: string[]) => lines[(s.day + drug.length) % lines.length];
  if (at <= M.swing) return { direction: 'low', text: pickOne([`Too many people are selling ${drug} today.`, `It's a slow day for ${drug}.`, `Somebody here needs to unload ${drug} fast.`]) };
  if (at >= 1 - M.swing) return { direction: 'high', text: pickOne([`Not many people have ${drug} today.`, `Everybody wants ${drug} today.`, `The usual ${drug} dealer here didn't show up.`]) };
  return null;
}
