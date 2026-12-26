import { describe, expect, test } from 'vitest';
import { SIT_DOWN, TERMS } from '../src/game/config/sitDowns';
import { TURF, rivalAt } from '../src/game/config/turf';
import { dailySales } from '../src/game/crew/posts';
import { applyMove, type Move } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { asksOf } from '../src/game/sitDowns/asks';
import { readOn, sitDownOdds } from '../src/game/sitDowns/odds';
import { cantSend } from '../src/game/sitDowns/sitDown';
import { sitDownPrice, takeTerms, type Size } from '../src/game/sitDowns/terms';
import { exitFee, unitPrice } from '../src/game/suppliers/deal';
import { supplyDay } from '../src/game/suppliers/supplyDay';
import { joinPrice, peacePrice, tollOn } from '../src/game/turf/turf';
import { turfDay } from '../src/game/turf/turfDay';
import type { Consigliere, GameState, Runner, SitDownWho, Supply, SupplyDeal, Turf } from '../src/game/types';
import { talent } from './people';

const adviser = (skill = 100): Consigliere => ({ id: 90, name: 'Mr. Feldman', connections: 0, skill, since: 20 });
const runner = (): Runner => ({ ...talent, id: 1, name: 'R1', skill: 60, smarts: 100, share: 0.15, loyalty: 90, hiredOn: 1, rep: 3, post: { place: 'harlem', good: 'heroin', stock: 400, paid: 4000 }, reports: [], goals: [], skimmed: 0 });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 3), stage: 'crew', day: 20, cash: 5e7, debt: 0, consigliere: adviser(), ...more });
const withTurf = (turf: Partial<Turf>, more: Partial<GameState> = {}): GameState => {
  const s = game(more);
  return { ...s, turf: { ...s.turf, harlem: { ...s.turf.harlem!, ...turf } } };
};
const deal: SupplyDeal = { good: 'coke', size: 0, endsOn: 40, bought: 0, owed: 0, dealers: false };
const withSupply = (supply: Partial<Supply>, more: Partial<GameState> = {}) => game({ supplies: { coke: { good: 'coke', deal: null, war: null, awayUntil: 0, ...supply } }, ...more });
const warFee = Math.round(exitFee(deal) * 1.5);

const play = (s: GameState, move: Move) => {
  const next = applyMove(s, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
};
/** Rides the train for a few days, waving off anything that isn't the sit-down. */
const ride = (s: GameState, days: number) => {
  for (let i = 0; i < days; i++) s = play({ ...s, pending: [], health: 100 }, { type: 'travel', to: s.at === 'park' ? 'bronx' : 'park' });
  return s;
};
const seeds = (s: GameState, n = 300) => Array.from({ length: n }, (_, i) => ({ ...s, rng: i * 7919 + 1 }));
/** How a sit-down turns out over many tries. */
const outcomes = (s: GameState) => seeds(s).map(g => ride(g, 2)).filter(g => !g.over);
const offer = (s: GameState) => s.pending.find(p => p.type === 'sitDown');
const terms = (s: GameState, ...[who, ask, size]: [SitDownWho, Parameters<typeof takeTerms>[2], Size]) => {
  const next = structuredClone(s);
  expect(takeTerms(next, who, ask, size)).not.toBeNull();
  return next;
};

describe('who he can meet', () => {
  test('bosses you have business with', () => {
    expect((['quiet', 'war', 'paying', 'split', 'gone', 'joined'] as const).map(status => asksOf(withTurf({ status }), 'harlem'))).toEqual([[], ['peace'], ['cut', 'split'], ['join'], [], []]);
    const s = game();
    s.turf.coney!.status = 'paying';
    expect(asksOf(s, 'coney')).toEqual(['cut']);
  });

  test('suppliers who have called, but never the militia', () => {
    expect(asksOf(game(), 'coke')).toEqual([]);
    expect(asksOf(withSupply({ war: { fee: 1 } }), 'coke')).toEqual(['peace']);
    expect(asksOf(withSupply({ deal }), 'coke')).toEqual(['price', 'time']);
    expect(asksOf(withSupply({ deal: { ...deal, bought: 100 } }), 'coke')).toEqual(['price']);
    expect(asksOf(withSupply({ awayUntil: 30 }), 'coke')).toEqual(['chance']);
    expect(asksOf(withSupply({}), 'coke')).toEqual([]);
    expect(asksOf(game({ supplies: { acid: { good: 'acid', deal: null, war: { fee: 1 }, awayUntil: 0 } } }), 'acid')).toEqual([]);
  });
});

describe('the trip', () => {
  const send: Move = { type: 'sendConsigliere', who: 'harlem', ask: 'peace' };

  test('two days with no advice, then five at home', () => {
    const s = play(withTurf({ status: 'war' }, { tips: [{ text: 'Buy low.' }] }), send);
    expect([s.sitDowns.away?.backOn, s.tips]).toEqual([22, []]);
    const next = ride(s, 1);
    expect([next.tips, next.sitDowns.away !== null]).toEqual([[], true]);
    expect(applyMove({ ...next, pending: [] }, send)).toBeNull();
    const back = ride(next, 1);
    expect([back.sitDowns.away, back.sitDowns.homeUntil, back.tips.length > 0]).toEqual([null, 27, true]);
    const open = { ...back, sitDowns: { ...back.sitDowns, refused: {} } };
    expect([26, 27].map(day => cantSend({ ...open, day }, 'harlem'))).toEqual(['Needs to stay home until day 27', null]);
  });

  test('takes a consigliere, and a new one does not skip the rest', () => {
    expect(applyMove(withTurf({ status: 'war' }, { consigliere: null }), send)).toBeNull();
    const s = play(withTurf({ status: 'war' }, { consigliereCandidate: adviser() }), send);
    for (const move of ['hireConsigliere', 'fireConsigliere'] as const) expect(play(s, { type: move }).sitDowns).toMatchObject({ away: null, homeUntil: 25 });
  });

  test('nobody he is meeting hits you, and the war goes on after', () => {
    const war = withTurf({ status: 'war' }, { crew: [runner()], sitDowns: { away: { who: 'harlem', ask: 'peace', backOn: 22 }, homeUntil: 0, refused: {} } });
    const hits = (s: GameState) => seeds(s, 100).filter(g => { const next = structuredClone(g); turfDay(next); return next.notices.length; }).length;
    expect(hits(war)).toBe(0);
    expect(hits({ ...war, sitDowns: { ...war.sitDowns, away: null } })).toBeGreaterThan(5);
    const supplier = withSupply({ war: { fee: 1 } }, { sitDowns: { away: { who: 'coke', ask: 'peace', backOn: 22 }, homeUntil: 0, refused: {} } });
    const shot = (s: GameState) => seeds(s, 100).filter(g => { const next = structuredClone(g); supplyDay(next); return next.notices.length; }).length;
    expect(shot(supplier)).toBe(0);
    expect(shot({ ...supplier, sitDowns: { ...supplier.sitDowns, away: null } })).toBeGreaterThan(5);
  });

  test('hitting the crew he is sitting with ends the talks for 30 days', () => {
    const s = play(play(withTurf({ status: 'war' }), send), { type: 'hitCrew', place: 'harlem' });
    expect(s.sitDowns).toEqual({ away: null, homeUntil: 25, refused: { harlem: 20 + SIT_DOWN.betrayed } });
    expect(s.notices.some(n => n.type === 'sitDown')).toBe(true);
  });

  test('a supplier waits for him to get home before settling the month', () => {
    const away = { away: { who: 'coke' as const, ask: 'time' as const, backOn: 41 }, homeUntil: 0, refused: {} };
    const due = (sitDowns: GameState['sitDowns']) => { const s = withSupply({ deal }, { day: 40, sitDowns }); supplyDay(s); return s.pending.length; };
    expect(due(away)).toBe(0);
    expect(due({ ...away, away: null })).toBe(1);
  });

  test('comes home with nothing if it is already settled', () => {
    const s = play(play(withTurf({ status: 'war' }), send), { type: 'makePeace', place: 'harlem' });
    const back = ride(s, 2);
    expect([back.sitDowns.refused, offer(back)]).toEqual([{}, undefined]);
  });
});

describe('how it goes', () => {
  test('the odds follow his skill, your strength and your history', () => {
    const at = (s: GameState, skill: number, who: SitDownWho) => sitDownOdds(s, adviser(skill), who);
    const even = withSupply({ deal });
    expect(at(even, 20, 'coke')).toBeCloseTo(0.4);
    expect(at(even, 100, 'coke')).toBeCloseTo(0.8);
    expect(at(withSupply({ deal: { ...deal, bought: 100 } }), 60, 'coke')).toBeCloseTo(0.75);
    expect(at(withSupply({ deal: { ...deal, owed: 50 } }), 60, 'coke')).toBeCloseTo(0.45);
    expect(at(withSupply({ war: { fee: 1 } }), 60, 'coke')).toBeCloseTo(0.5);
    expect(at(withTurf({ status: 'paying' }), 60, 'harlem') - at(withTurf({ status: 'paying', warred: true }), 60, 'harlem')).toBeCloseTo(0.1);
    expect(at(withTurf({ status: 'paying', strength: 5 }), 60, 'harlem')).toBeCloseTo(0.75);
    expect(at(withTurf({ status: 'paying', strength: 1 }), 100, 'harlem')).toBe(SIT_DOWN.best);
    expect(rivalAt('coney')!.stubborn).toBe(true);
  });

  test('yes, halfway or no, about as often as they should', () => {
    const s = play(withTurf({ status: 'war' }, { consigliere: adviser(60) }), { type: 'sendConsigliere', who: 'harlem', ask: 'peace' });
    const odds = sitDownOdds(s, adviser(60), 'harlem');
    const all = outcomes(s);
    const share = (size: Size) => all.filter(g => (offer(g) as { size: Size } | undefined)?.size === size).length / all.length;
    expect(Math.abs(share('full') - odds)).toBeLessThan(0.1);
    expect(Math.abs(share('half') - (1 - odds) / 3)).toBeLessThan(0.1);
    const no = all.filter(g => !offer(g));
    expect(no.length).toBeGreaterThan(0);
    for (const g of no) expect(g.sitDowns.refused.harlem).toBe(22 + SIT_DOWN.refused);
  });

  test('his read is steady, does not touch the dice, and is wrong less often when he is good', () => {
    const s = withSupply({ war: { fee: 1 } });
    const rng = s.rng;
    const wrong = (skill: number) => Array.from({ length: 400 }, (_, id) => ({ ...adviser(skill), id })).filter(a => readOn(s, a, 'coke', 'peace') !== (skill === 100 ? 'likely' : 'unlikely')).length / 400;
    expect(readOn(s, adviser(), 'coke', 'peace')).toBe(readOn(s, adviser(), 'coke', 'peace'));
    expect(wrong(100)).toBeLessThan(0.12);
    expect(wrong(20)).toBeGreaterThan(0.25);
    expect(s.rng).toBe(rng);
  });

  test('taking an offer pays for it, and turning it down closes the door for a week', () => {
    const s: GameState = withTurf({ status: 'war' }, { pending: [{ type: 'sitDown', who: 'harlem', ask: 'peace', size: 'half' }] });
    const paid = play(s, { type: 'sitDown', yes: true });
    expect([paid.turf.harlem!.status, s.cash - paid.cash]).toEqual(['paying', peacePrice(s.turf.harlem!) * 0.75]);
    expect(applyMove({ ...s, cash: 100 }, { type: 'sitDown', yes: true })).toBeNull();
    expect(play({ ...s, cash: 100 }, { type: 'sitDown', yes: false }).sitDowns.refused.harlem).toBe(27);
  });
});

describe('what he can get from a boss', () => {
  test('peace at half price', () => {
    const s = withTurf({ status: 'war' });
    expect(sitDownPrice(s, 'harlem', 'peace', 'full')).toBe(peacePrice(s.turf.harlem!) / 2);
  });

  test('a smaller cut for 30 days', () => {
    const s = withTurf({ status: 'paying' });
    expect([tollOn(s, 'harlem', 1000), tollOn(terms(s, 'harlem', 'cut', 'full'), 'harlem', 1000), tollOn(terms(s, 'harlem', 'cut', 'half'), 'harlem', 1000)]).toEqual([200, 100, 150]);
    const cut = terms(s, 'harlem', 'cut', 'full');
    const on = (day: number) => { const next = { ...structuredClone(cut), day }; turfDay(next); return tollOn(next, 'harlem', 1000); };
    expect([on(50), on(51)]).toEqual([100, 200]);
  });

  test('a better split, or a smaller cut if they only go halfway', () => {
    const s = withTurf({ status: 'paying' }, { crew: [runner()] });
    const sales = (g: GameState) => dailySales(g, g.crew[0], g.crew[0].post!);
    const split = terms(s, 'harlem', 'split', 'full');
    expect(sales(split)).toBeCloseTo(sales(s) * TURF.easySplit);
    expect(terms(s, 'harlem', 'split', 'half').turf.harlem).toMatchObject({ status: 'paying', cutDeal: { off: TERMS.cut.half } });
    expect(play(split, { type: 'hitCrew', place: 'harlem' }).turf.harlem!.easySplit).toBeUndefined();
  });

  test('a price to join you', () => {
    const s = withTurf({ status: 'split' });
    expect(joinPrice(terms(s, 'harlem', 'join', 'full').turf.harlem!)).toBe(joinPrice(s.turf.harlem!) * 0.75);
  });
});

describe('what he can get from a supplier', () => {
  test('peace never costs less than leaving', () => {
    const s = withSupply({ war: { fee: warFee } });
    expect((['full', 'half'] as const).map(size => sitDownPrice(s, 'coke', 'peace', size))).toEqual([exitFee(deal), Math.round(exitFee(deal) * 1.25)]);
    expect(play(terms(s, 'coke', 'peace', 'full'), { type: 'signDeal', good: 'coke', size: 0 }).supplies.coke!.deal).not.toBeNull();
  });

  test('a better price that ends, and survives a bigger deal', () => {
    const s = terms(withSupply({ deal: { ...deal, bought: 100, endsOn: 90 } }), 'coke', 'price', 'full');
    expect(unitPrice(s.supplies.coke!.deal!)).toBe(Math.round(unitPrice(deal) * 0.9));
    expect(play(s, { type: 'signDeal', good: 'coke', size: 1 }).supplies.coke!.deal!.discount).toBeDefined();
    const later = { ...structuredClone(s), day: 51 };
    supplyDay(later);
    expect(unitPrice(later.supplies.coke!.deal!)).toBe(unitPrice(deal));
  });

  test('more time, once a month', () => {
    const s = terms(withSupply({ deal }), 'coke', 'time', 'full');
    expect([s.supplies.coke!.deal!.endsOn, asksOf(s, 'coke')]).toEqual([50, ['price']]);
    expect(terms(withSupply({ deal: { ...deal, endsOn: 19 } }), 'coke', 'time', 'half').supplies.coke!.deal!.endsOn).toBe(25);
  });

  test('another chance', () => {
    const s = withSupply({ awayUntil: 40 });
    expect((['full', 'half'] as const).map(size => terms(s, 'coke', 'chance', size).supplies.coke!.awayUntil)).toEqual([20, 30]);
  });
});

test('older saves can send him too', () => {
  const run = structuredClone(startRun(0, 5));
  delete (run.state as Partial<GameState>).sitDowns;
  Object.assign(run.state, { stash: emptyBag() });
  expect(restoreRun(run)!.state.sitDowns).toEqual({ away: null, homeUntil: 0, refused: {} });
});
