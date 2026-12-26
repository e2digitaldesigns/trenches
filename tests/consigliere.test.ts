import { describe, expect, test } from 'vitest';
import { rightOdds } from '../src/game/consigliere/advise';
import { cutShare } from '../src/game/consigliere/hire';
import { TOPICS } from '../src/game/consigliere/topics';
import { addUp, net } from '../src/game/ledger';
import { applyMove, type Move } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import type { Consigliere, GameState, Runner } from '../src/game/types';
import { talent } from './people';

const adviser = (skill = 100): Consigliere => ({ id: 90, name: 'Mr. Feldman', connections: 0, skill });
const runner = (id: number, more: Partial<Runner> = {}): Runner => ({ ...talent, id, name: `R${id}`, skill: 60, smarts: 100, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0, ...more });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 5), stage: 'crew', day: 20, cash: 100000, debt: 0, prices: { coke: 16000, acid: 4300 }, ...more });
const play = (s: GameState, move: Move) => {
  const next = applyMove(s, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
};
const think = (id: string, s: GameState) => TOPICS.find(t => t.id === id)!.think(s);

test('better advisers take a bigger cut, up to 20%, and are right more often', () => {
  expect([20, 100].map(skill => cutShare(adviser(skill)))).toEqual([0.04, 0.2]);
  expect([20, 60, 100].map(skill => Math.round(rightOdds(adviser(skill)) * 100))).toEqual([59, 77, 95]);
});

test('the cut is a share of earnings, not of everything that moves', () => {
  const s = game({ consigliere: adviser(), bag: { ...emptyBag(), coke: 2 }, paid: { ...emptyBag(), coke: 11000 } });
  const after = play(play(s, { type: 'sell', good: 'coke', qty: 2 }), { type: 'travel', to: 'harlem' });
  expect(after.books.days[0]).toMatchObject({ sales: 10000, consigliere: -2000 });
  expect(play(s, { type: 'travel', to: 'harlem' }).books.days[0].consigliere).toBeUndefined();
});

test('hiring gets you advice right away, and as much as they have the skill for', () => {
  const s = play(game({ consigliereCandidate: adviser(20), crew: [runner(1)], debt: 5000 }), { type: 'hireConsigliere' });
  expect([s.consigliere?.name, s.tips.length, s.consigliereCandidate]).toEqual(['Mr. Feldman', 1, null]);
  expect(play(s, { type: 'fireConsigliere' }).tips).toEqual([]);
});

test('a middling adviser gives good advice about three times in four', () => {
  const s = game({ debt: 5000 });
  const good = think('debt', s)!.good.text;
  const hired = Array.from({ length: 1000 }, (_, i) => play({ ...s, rng: i * 7919, consigliereCandidate: adviser(60) }, { type: 'hireConsigliere' }));
  const right = hired.filter(h => h.tips[0].text === good).length / hired.length;
  expect(right).toBeGreaterThan(0.73);
  expect(right).toBeLessThan(0.81);
});

describe('what they think', () => {
  test('buys what is cheap, and the bad version buys what is not', () => {
    const { good, bad } = think('buying', game())!;
    expect([good.move, bad.move]).toMatchObject([{ good: 'coke' }, { good: 'acid' }]);
  });

  test('knows who is stealing', () => {
    const s = game({ crew: [runner(1), runner(2, { skimmed: 5000 })] });
    const { good, bad } = think('books', s)!;
    expect([good.move, bad.move]).toEqual([{ type: 'checkBooks', id: 2 }, { type: 'checkBooks', id: 1 }]);
    expect(think('books', game({ crew: [runner(1)] }))).toBeNull();
  });

  test('finds a runner a better job', () => {
    const { good, bad } = think('runners', game({ crew: [runner(1)], stashSpace: 400, stash: { ...emptyBag(), acid: 300 }, stashPaid: { ...emptyBag(), acid: 1000 } }))!;
    expect(good.move).toMatchObject({ type: 'assign', id: 1, place: 'midtown' });
    expect(bad.move).not.toEqual(good.move);
  });

  test('warns you before the crew runs out', () => {
    const s = game({ crew: [runner(1, { post: { place: 'bronx', good: 'acid', stock: 5, paid: 1000 } })] });
    expect(think('stock', s)!.good.text).toContain('run out of acid');
    expect(think('stock', { ...s, stash: { ...emptyBag(), acid: 1000 } })).toBeNull();
  });

  test('picks buildings you can afford', () => {
    const { good, bad } = think('buildings', game({ stage: 'estate', cash: 1e6, bank: 5e6 }))!;
    for (const tip of [good, bad]) expect(applyMove(game({ stage: 'estate', cash: 1e6, bank: 5e6 }), tip.move!)).not.toBeNull();
  });
});

test('taking a tip does it and crosses it off', () => {
  const s = game({ consigliere: adviser(), at: 'bronx', debt: 5000 });
  const { good } = think('debt', s)!;
  const after = play({ ...s, tips: [good, { text: 'Just a thought.' }] }, { type: 'takeTip', index: 0 });
  expect([after.debt, after.tips]).toEqual([0, [{ text: 'Just a thought.' }]]);
  expect(applyMove({ ...s, tips: [{ text: 'Just a thought.' }] }, { type: 'takeTip', index: 0 })).toBeNull();
});

test('the same subject does not win every day, but an urgent one does', () => {
  const quiet = { stage: 'estate', cash: 3e6, bank: 3e7, consigliere: adviser(20), crew: [runner(1, { reports: [1, 1, 1, 1, 1] as never })] } as const;
  const days = (more: Partial<GameState>) => {
    const said: string[] = [];
    let s = game({ ...quiet, ...more, lieutenant: null } as Partial<GameState>);
    for (let i = 0; i < 10; i++) {
      s = play({ ...s, pending: [], stars: 0, health: 100 }, { type: 'endDay' });
      said.push(s.tips.map(t => t.text).join());
    }
    return said;
  };
  const said = days({});
  expect(said.every(text => text)).toBe(true);
  expect(said.some((text, i) => i && text === said[i - 1])).toBe(false);
  const { rusk } = game();
  const angry = days({ rusk: { ...rusk, met: true, mood: 0, nextMeet: 999 } });
  expect(angry.every(text => text.includes('Rusk'))).toBe(true);
});

test('the best adviser has plenty to say on a quiet day, without saying the same thing twice', () => {
  const crew = [runner(1, { loyalty: 30, reports: [1, 1, 1, 1, 1] }), runner(2, { goodDays: 12, nerve: 80, post: { place: 'harlem', good: 'acid', stock: 5, paid: 1000 } })];
  let s = game({ consigliere: adviser(), crew, stars: 3, cash: 3e5 });
  for (let i = 0; i < 12; i++) {
    s = play({ ...s, crew: structuredClone(crew), pending: [], stars: 3, health: 100, cash: 3e5 }, { type: 'travel', to: s.at === 'harlem' ? 'park' : 'harlem' });
    expect(s.tips.length).toBeGreaterThanOrEqual(4);
    expect(new Set(s.tips.map(t => t.text)).size).toBe(s.tips.length);
  }
});

test('speaks up about unhappy people, too few drivers, and the cops', () => {
  const s = game({ stars: 3, crew: [runner(1, { loyalty: 20, post: { place: 'harlem', good: 'acid', stock: 5, paid: 1000 } })], driverCandidates: [{ ...talent, id: 3, name: 'Dash', skill: 20, wage: 3000 }] });
  expect(think('unhappy', s)!.good.move).toEqual({ type: 'raise', id: 1 });
  expect(think('drivers', s)!.good.move).toEqual({ type: 'hireDriver', id: 3 });
  expect(think('stars', s)!.good.text).toContain('3 stars');
  const calm = game({ crew: [runner(1)] });
  expect(['unhappy', 'drivers', 'stars'].map(id => think(id, calm))).toEqual([null, null, null]);
});

test('the books add up', () => {
  const s = play(game({ drivers: [{ ...talent, id: 3, name: 'Dash', skill: 20, wage: 3000 }], debt: 1000 }), { type: 'travel', to: 'harlem' });
  expect(s.books.days[0]).toMatchObject({ wages: -3000, interest: -100 });
  expect(net(addUp([{ sales: 5, wages: -2 }, { sales: 1 }]))).toBe(4);
});

test('an adviser gets better with time on the job', () => {
  let s = play(game({ consigliereCandidate: adviser(40) }), { type: 'hireConsigliere' });
  for (let i = 0; i < 31; i++) s = play({ ...s, pending: [] }, { type: 'travel', to: s.at === 'harlem' ? 'park' : 'harlem' });
  expect(s.consigliere?.skill).toBe(60);
});
