import { COMPANIES, companyById, WALL } from '../config/wall';
import { between, spread } from '../rng';
import type { GameState, Stock, StockId } from '../types';

export const onWall = (s: GameState) => s.stage === 'wall';

export const newStocks = () => Object.fromEntries(COMPANIES.map(({ id, price }): [StockId, Stock] => [id, { fair: price, wobble: 0, push: 0, shares: 0, paid: 0, history: [price] }])) as Record<StockId, Stock>;

/** What your paper is doing to a price right now, as a power of e. */
const storyEffect = (s: GameState, id: StockId) => {
  const { story } = s.wall;
  if (!story) return 0;
  if (story.stock === id) return story.effect;
  return companyById(story.stock).rival === id ? story.rivalEffect : 0;
};

/** The price before your own buying and selling moves it. */
export const basePrice = (s: GameState, id: StockId) => s.wall.stocks[id].fair * Math.exp(s.wall.stocks[id].wobble + storyEffect(s, id));
export const stockPrice = (s: GameState, id: StockId) => Math.round(basePrice(s, id) * Math.exp(s.wall.stocks[id].push) * 100) / 100;

/** Today's change against yesterday's close. */
export function dayChange(s: GameState, id: StockId): number {
  const [, before] = s.wall.stocks[id].history;
  return before ? stockPrice(s, id) / before - 1 : 0;
}

/** What you'd get for everything if you sold it slowly. */
export const stocksValue = (s: GameState) => COMPANIES.reduce((sum, { id }) => sum + Math.floor(s.wall.stocks[id].shares * stockPrice(s, id)), 0);

/** A lasting change in what a company is worth. The rival gets some of it the other way. */
export function shake(s: GameState, id: StockId, change: number) {
  s.wall.stocks[id].fair *= Math.exp(change);
  s.wall.stocks[companyById(id).rival].fair *= Math.exp(-change * WALL.rubsOff);
}

/** An ordinary day on the exchange. */
export function driftPrices(s: GameState) {
  for (const { id } of COMPANIES) {
    const stock = s.wall.stocks[id];
    stock.fair *= Math.exp(WALL.drift + spread(s, [-1, 1]) * WALL.fairSwing);
    stock.wobble = stock.wobble * WALL.wobbleKept + spread(s, [-1, 1]) * WALL.wobble;
    stock.push *= 1 - WALL.pushFades;
  }
}

/** Yesterday's prices move back one, and today's goes on the front. */
export function closePrices(s: GameState) {
  for (const { id } of COMPANIES) {
    const stock = s.wall.stocks[id];
    stock.history = [stockPrice(s, id), ...stock.history].slice(0, WALL.history);
  }
}

/** The exchange was open long before you walked in, so the charts start full. */
export function openWall(s: GameState) {
  for (let i = between(s, 0, 2); i < WALL.history; i++) {
    driftPrices(s);
    closePrices(s);
  }
}
