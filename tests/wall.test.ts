import { describe, expect, test } from 'vitest';
import { COMPANIES, INDUSTRIES, companyById, PAPER, SEC, WALL } from '../src/game/config/wall';
import { STAGES } from '../src/game/config/stages';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { worth } from '../src/game/selectors';
import { checkStage } from '../src/game/stages';
import { managersDay } from '../src/game/wall/managers';
import { newsDay } from '../src/game/wall/news';
import { stockPrice } from '../src/game/wall/stocks';
import { buyCost, maxShares, saleValue } from '../src/game/wall/trading';
import type { GameState, Property, Runner, WallStreet } from '../src/game/types';
import { talent } from './people';

const base = newGame(0, 5);
const game = (wall: Partial<WallStreet> = {}, more: Partial<GameState> = {}): GameState => structuredClone({ ...base, stage: 'wall', day: 120, cash: 1e6, bank: 2e7, debt: 0, wall: { ...base.wall, ...wall }, ...more });
const paper = { trust: 80, nextStory: 0 };
const play = (s: GameState, ...moves: Move[]) => moves.reduce((state, move) => {
  const next = applyMove(state, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
}, s);
const building = (lot: string, more: Partial<Property> = {}): Property => ({ lot, paid: 500000, push: 'normal', rent: 'fair', mood: 60, strikeUntil: 0, closedUntil: 0, burned: false, ...more });

test('every company has a rival who agrees', () => {
  for (const { id, rival } of COMPANIES) expect(companyById(rival).rival).toBe(id);
  expect(INDUSTRIES.flatMap(i => i.pair).sort()).toEqual(COMPANIES.map(c => c.id).sort());
});

test('Wall Street opens once you have cleaned enough, and the charts are already full', () => {
  const boss: Runner = { ...talent, id: 1, name: 'Izzy', skill: 60, smarts: 100, share: 0.1, rep: 3, loyalty: 90, hiredOn: 1, reports: [], goals: [], skimmed: 0, post: null };
  const open = (cleaned: number) => {
    const s = game({}, { stage: 'estate', crew: [boss], lieutenant: 1, record: { ...base.record, cleaned } });
    checkStage(s, STAGES);
    return s;
  };
  expect(open(WALL.opensAt - 1).stage).toBe('estate');
  const s = open(WALL.opensAt);
  expect(s.stage).toBe('wall');
  for (const { id } of COMPANIES) expect(s.wall.stocks[id].history.length).toBeGreaterThan(30);
});

describe('trading', () => {
  test('buying and selling right back never makes money', () => {
    for (const qty of [1, 1000, 50000, 1e9]) {
      const s = game();
      const after = play(s, { type: 'buyStock', stock: 'fizz', qty }, { type: 'sellStock', stock: 'fizz', qty: 1e9 });
      expect(after.bank).toBeLessThanOrEqual(s.bank);
      expect(after.bank).toBeGreaterThan(s.bank - 5);
    }
  });
  test('splitting an order up does not make it cheaper', () => {
    const once = play(game(), { type: 'buyStock', stock: 'royal', qty: 40000 });
    const twice = play(game(), { type: 'buyStock', stock: 'royal', qty: 20000 }, { type: 'buyStock', stock: 'royal', qty: 20000 });
    expect(Math.abs(once.bank - twice.bank)).toBeLessThan(5);
  });
  test('big orders push the price, and you can never spend more than you have', () => {
    const s = game();
    const max = maxShares(s, 'fizz');
    expect(buyCost(s, 'fizz', max)).toBeLessThanOrEqual(s.bank);
    const after = play(s, { type: 'buyStock', stock: 'fizz', qty: max });
    expect(stockPrice(after, 'fizz')).toBeGreaterThan(stockPrice(s, 'fizz') * 1.05);
    expect(saleValue(s, 'fizz', 0)).toBe(0);
  });
  test('stocks count toward what you are worth', () => {
    const s = game();
    const after = play(s, { type: 'buyStock', stock: 'orbit', qty: 1000 });
    expect(Math.abs(worth(after) - worth(s))).toBeLessThan(500);
  });
});

describe('the newspaper', () => {
  test('costs clean money and only works once you own it', () => {
    expect(applyMove(game(), { type: 'runStory', stock: 'royal', kind: 'smear' })).toBeNull();
    expect(2e7 - play(game(), { type: 'buyPaper' }).bank).toBe(PAPER.price);
    expect(applyMove(game({ paper }), { type: 'buyPaper' })).toBeNull();
  });
  test('a smear sinks one company and lifts its rival', () => {
    const s = game({ paper });
    const after = play(s, { type: 'runStory', stock: 'royal', kind: 'smear' });
    expect(stockPrice(after, 'royal')).toBeLessThan(stockPrice(s, 'royal') * 0.8);
    expect(stockPrice(after, 'fizz')).toBeGreaterThan(stockPrice(s, 'fizz') * 1.1);
    expect(stockPrice(after, 'orbit')).toBe(stockPrice(s, 'orbit'));
    expect(after.wall.paper?.trust).toBe(80 - PAPER.smearCosts);
    expect(applyMove(after, { type: 'runStory', stock: 'orbit', kind: 'puff' })).toBeNull();
  });
  test('a correction brings the price most of the way back', () => {
    const s = game({ paper });
    const after = play(s, { type: 'runStory', stock: 'royal', kind: 'smear' }, { type: 'printCorrection' });
    expect(stockPrice(after, 'royal')).toBeCloseTo(stockPrice(s, 'royal') * (1 - PAPER.scar), 1);
    expect(after.wall.paper?.trust).toBe(80 - PAPER.smearCosts + PAPER.correctionEarns);
  });
  test('nobody moves for a paper they do not trust', () => {
    const s = game({ paper: { trust: 0, nextStory: 0 } });
    expect(stockPrice(play(s, { type: 'runStory', stock: 'royal', kind: 'smear' }), 'royal')).toBe(stockPrice(s, 'royal'));
  });
  test('a fake story falls apart by itself', () => {
    let s = play(game({ paper }), { type: 'runStory', stock: 'royal', kind: 'puff' });
    for (let i = 0; i < PAPER.lasts; i++) s = play({ ...s, pending: [] }, { type: 'endDay' });
    expect(s.wall.story).toBeNull();
  });
});

describe('the SEC', () => {
  const heat = (s: GameState) => s.wall.sec.heat;
  test('ignores ordinary trades', () => {
    expect(heat(play(game({ paper }), { type: 'buyStock', stock: 'fizz', qty: 1e5 }))).toBe(0);
  });
  test('notices trades just before a story and during one, in both companies', () => {
    const before = play(game({ paper }), { type: 'buyStock', stock: 'fizz', qty: 1e5 }, { type: 'runStory', stock: 'royal', kind: 'smear' });
    expect(heat(before)).toBeGreaterThan(5);
    expect(heat(play(before, { type: 'buyStock', stock: 'royal', qty: 30000 }))).toBeGreaterThan(heat(before));
    expect(heat(play(before, { type: 'buyStock', stock: 'orbit', qty: 30000 }))).toBe(heat(before));
  });
  test('forgets trades after a few days', () => {
    let s = play(game({ paper }), { type: 'buyStock', stock: 'fizz', qty: 1e5 });
    for (let i = 0; i <= SEC.lookBack; i++) s = play({ ...s, pending: [] }, { type: 'endDay' });
    expect(heat(play({ ...s, pending: [] }, { type: 'runStory', stock: 'royal', kind: 'smear' }))).toBe(0);
  });
  test('refusing to pay freezes your account', () => {
    const s = game({ sec: { heat: 60, met: true, nextVisit: 0 } }, { pending: [{ type: 'sec', fine: 1e6, first: false }] });
    const frozen = play(s, { type: 'sec', choice: 'refuse' });
    expect(applyMove(frozen, { type: 'buyStock', stock: 'fizz', qty: 1 })).toBeNull();
    expect(applyMove({ ...frozen, day: frozen.wall.frozenUntil + 1 }, { type: 'buyStock', stock: 'fizz', qty: 1 })).not.toBeNull();
    const paid = play(s, { type: 'sec', choice: 'pay' });
    expect([paid.bank, heat(paid), paid.books.today.fines]).toEqual([1.9e7, 20, -1e6]);
  });
});

describe('tips', () => {
  const tip = { stock: 'vantek' as const, change: -0.2, text: 'Vantek TVs are overheating.', breaks: 124 };
  test('come true on the day, for good', () => {
    const s = structuredClone(game({ tip }, { day: 124 }));
    const [vantek, orbit] = [s.wall.stocks.vantek.fair, s.wall.stocks.orbit.fair];
    newsDay(s);
    expect(s.wall.stocks.vantek.fair).toBeCloseTo(vantek * Math.exp(-0.2));
    expect(s.wall.stocks.orbit.fair).toBeCloseTo(orbit * Math.exp(0.1));
  });
  test('printing one first earns trust', () => {
    const after = play(game({ tip, paper }), { type: 'printTip' });
    expect([after.wall.tip, after.wall.paper?.trust, after.wall.news[0].text]).toEqual([null, 80 + PAPER.truthEarns, tip.text]);
  });
});

test('managers fix what burns and ease off when the IRS is close', () => {
  const run = (heat: number) => {
    const s = structuredClone(game({ managers: true }, { properties: [building('bronx1', { burned: true }), building('harlem3')], irs: { heat, met: true, nextVisit: 0 } }));
    managersDay(s);
    return s.properties.map(p => [p.push, p.burned]);
  };
  expect(run(80)).toEqual([['low', false], ['low', false]]);
  expect(run(5)).toEqual([['high', false], ['high', false]]);
});

test('older saves get a quiet exchange', () => {
  const state = { ...game({}, { stage: 'estate' }) } as unknown as Record<string, unknown>;
  delete state.wall;
  const run = restoreRun({ rules: 15, seed: 5, days: 0, moves: [], state })!;
  expect(run.state.wall.paper).toBeNull();
  expect(applyMove(run.state, { type: 'endDay' })).not.toBeNull();
});
