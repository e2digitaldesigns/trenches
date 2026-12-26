import { describe, expect, test } from 'vitest';
import { RUNNERS, STREET_MONEY } from '../src/game/config/turf';
import { exposure, guardsAround } from '../src/game/crew/muscle';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { caughtOdds, runnerPrice } from '../src/game/turf/informants';
import { hasOwnSource } from '../src/game/turf/secondOpinion';
import { seriousOffer } from '../src/game/turf/streetMoney';
import type { CrewReport, GameState, Guard, Informant, PlaceId, Range, Turf } from '../src/game/types';
import { talent } from './people';

const guard = (id: number, more: Partial<Guard> = {}): Guard => ({ ...talent, id, name: `G${id}`, strength: 60, wage: 100, guards: null, ...more });
const game = (turf: Partial<Turf> = {}, more: Partial<GameState> = {}): GameState => {
  const s: GameState = { ...newGame(0, 3), stage: 'crew', day: 20, cash: 3e6, debt: 0, muscle: [guard(1, { guards: 'you' }), guard(2)], ...more };
  return { ...s, turf: { ...s.turf, harlem: { ...s.turf.harlem!, strength: 80, start: 80, backup: 60, weekly: 160000, ...turf } } };
};
const found = (informant: Partial<Informant> = {}, more: Partial<GameState> = {}) => game({ informant: { name: 'Peanut', ...informant } }, more);
const move = (type: 'payRunner' | 'roughUpRunner' | 'dropRunner'): Move => ({ type, place: 'harlem' });
const send = (id: number, type: 'findRunner' | 'protectRunner' = 'findRunner', place: PlaceId = 'harlem'): Move => ({ type, place, guard: id });
const play = (s: GameState, m: Move) => applyMove(s, m)!;
const nextDay = (s: GameState) => play({ ...s, pending: [], notices: [], stars: 0 }, { type: 'travel', to: s.at === 'park' ? 'bronx' : 'park' });
const inside = ([low, high]: Range, n: number) => n >= low && n <= high;
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i * 7919);
const share = <T>(list: T[], is: (one: T) => boolean) => list.filter(is).length / list.length;
const near = (n: number, odds: number, off = 0.05) => expect(Math.abs(n - odds)).toBeLessThan(off);
const latest = (s: GameState) => s.turf.harlem!.reports![0];

describe('finding one', () => {
  test('takes a guard for a day, and then you have a name', () => {
    const sent = play(game(), send(1));
    expect([guardsAround(sent).map(g => g.id), exposure(sent, 'you')]).toEqual([[2], 1]);
    expect(applyMove(sent, send(2))).toBeNull();
    const back = nextDay(sent);
    expect([back.turf.harlem!.informant?.name !== undefined, back.turf.harlem!.looking, guardsAround(back).length]).toEqual([true, undefined, 2]);
    expect(back.muscle[0].guards).toBe('you');
    expect(back.turf.harlem!.reports).toBeUndefined();
  });

  test('one per crew, with a name nobody else has', () => {
    const both = nextDay(play(play(game(), send(1)), send(2, 'findRunner', 'brooklyn')));
    expect(both.turf.harlem!.informant!.name).not.toBe(both.turf.brooklyn!.informant!.name);
    expect(applyMove(both, send(1))).toBeNull();
  });

  test('nobody comes back if you let the guard go', () => {
    const { turf } = nextDay(play(play(game(), send(2)), { type: 'fireMuscle', id: 2 }));
    expect([turf.harlem!.informant, turf.harlem!.looking]).toEqual([undefined, undefined]);
  });

  test('not for a crew you already know, and not with a busy guard', () => {
    expect(applyMove(game({ status: 'joined' }), send(1))).toBeNull();
    expect(applyMove(game({ status: 'war', open: true }), send(1))).toBeNull();
    expect(applyMove(game({}, { muscle: [guard(1, { awayUntil: 22 })] }), send(1))).toBeNull();
  });
});

describe('paying them', () => {
  test('costs half a serious offer, and they talk tomorrow', () => {
    const s = found();
    const paid = play(s, move('payRunner'));
    expect([s.cash - paid.cash, runnerPrice(s)]).toEqual([seriousOffer(s, 'crew') / 2, seriousOffer(s, 'crew') / 2]);
    expect(applyMove(paid, move('payRunner'))).toBeNull();
    const heard = nextDay(paid);
    expect(latest(heard)).toMatchObject({ who: 'Peanut', from: 'runner', day: 21, strength: expect.anything(), income: expect.anything(), backup: expect.anything() });
    const again: GameState = { ...heard, pending: [], turf: { ...heard.turf, harlem: { ...heard.turf.harlem!, informant: { name: 'Peanut', talked: 21 } } } };
    expect([applyMove({ ...again, day: 21 }, move('payRunner')), applyMove({ ...again, day: 22 }, move('payRunner')) !== null]).toEqual([null, true]);
  });

  test('if you keep paying, you hear every 2 days', () => {
    // Nobody gets caught with these dice.
    let s = found({}, { rng: 7 });
    const days: number[] = [];
    for (let i = 0; i < 6; i++) {
      s = nextDay({ ...(applyMove({ ...s, pending: [] }, move('payRunner')) ?? s), health: 100 });
      if (latest(s)?.day === s.day) days.push(s.day);
    }
    expect(days).toEqual([21, 23, 25]);
  });
});

describe('protecting them', () => {
  test('ties up the guard until you put them on somebody else', () => {
    const s = play(found(), send(1, 'protectRunner'));
    expect([s.muscle[0].guards, s.muscle[0].watching, exposure(s, 'you'), s.cash]).toEqual([null, 'harlem', 1, found().cash]);
    for (const m of [send(1, 'findRunner', 'brooklyn'), send(2, 'protectRunner'), move('payRunner'), move('roughUpRunner')]) expect(applyMove(s, m)).toBeNull();
    const off = play(s, { type: 'guard', id: 1, who: null });
    expect([off.muscle[0].watching, off.turf.harlem!.informant?.name]).toEqual([undefined, 'Peanut']);
  });

  test('they talk the next day and every 7 days after, but no sooner by switching guards', () => {
    // Nobody gets caught with these dice.
    let s = play(found({}, { rng: 7 }), send(1, 'protectRunner'));
    const days: number[] = [];
    for (let i = 0; i < 15; i++) {
      s = nextDay({ ...s, health: 100 });
      if (latest(s)?.day === s.day) days.push(s.day);
    }
    expect(days).toEqual([21, 28, 35]);
    const swapped = play(play({ ...s, pending: [] }, { type: 'guard', id: 1, who: null }), send(2, 'protectRunner'));
    expect(swapped.turf.harlem!.informant!.next).toBe(42);
  });
});

describe('roughing them up', () => {
  test('is free and right away, and it ends there', () => {
    const s = play(found(), move('roughUpRunner'));
    expect([s.cash, latest(s).from, s.turf.harlem!.informant]).toEqual([found().cash, 'rough', undefined]);
    expect([applyMove({ ...s, day: 24 }, send(1)), applyMove({ ...s, day: 25 }, send(1)) !== null]).toEqual([null, true]);
    expect(applyMove(found({}, { muscle: [] }), move('roughUpRunner'))).toBeNull();
  });

  test('1 time in 4 the crew finds out and comes for you the next day, at war or not', () => {
    const all = seeds(1200).map(rng => play(found({}, { rng }), move('roughUpRunner')));
    near(share(all, s => s.turf.harlem!.angryOn === 21), RUNNERS.rough.foundOut);
    const angry = all.filter(s => s.turf.harlem!.angryOn).slice(0, 60).map(s => ({ ...s, muscle: [] }));
    for (const s of angry) {
      const after = nextDay(s);
      expect(after.health).toBeLessThan(100); // no runners or stash to go for, so they go for you
      expect([after.turf.harlem!.angryOn, after.turf.harlem!.status]).toEqual([undefined, 'quiet']);
    }
  });
});

describe('how often they are right', () => {
  const right = (list: CrewReport[]) => [share(list, r => inside(r.strength!, 80)), share(list, r => inside(r.income!, 160000)), share(list, r => inside(r.backup!, 60))];
  const hear = (s: GameState, act: Move, wait: boolean) => seeds(1500).map(rng => { const done = play({ ...s, rng }, act); return latest(wait ? nextDay(done) : done); });
  test.each([
    ['paid', RUNNERS.pay.truth, () => hear(found(), move('payRunner'), true)],
    ['protected', RUNNERS.protect.truth, () => hear(found(), send(1, 'protectRunner'), true)],
    ['roughed up', RUNNERS.rough.truth, () => hear(found(), move('roughUpRunner'), false)],
  ])('%s: each answer about as often as it says', (_, truth, list) => {
    for (const odds of right(list())) near(odds, truth);
  });
});

describe('getting caught', () => {
  test('about 4 days in 100, and 1 with an average guard', () => {
    expect([caughtOdds('harlem'), Math.round(caughtOdds('harlem', guard(1)) * 1000) / 1000]).toEqual([0.04, 0.011]);
    expect(caughtOdds('harlem', guard(1, { strength: 100 }))).toBeLessThan(caughtOdds('harlem', guard(1, { strength: 20 })));
  });

  test('half get hurt, half get fed, and only once they have told you something', () => {
    const after = seeds(12000).map(rng => nextDay(found({ talked: 19 }, { rng })));
    const [hurt, fed] = [share(after, s => !s.turf.harlem!.informant), share(after, s => !!s.turf.harlem!.informant?.fed)];
    near(hurt, 0.02, 0.006);
    near(fed, 0.02, 0.006);
    expect(seeds(500).every(rng => nextDay(found({}, { rng })).turf.harlem!.informant)).toBe(true);
  });

  test('you hear about it when they get hurt, and get your guard back, but never when they are fed', () => {
    const watched = found({ talked: 19, next: 99 }, { muscle: [guard(1, { watching: 'harlem', strength: 1 })] });
    const after = seeds(6000).map(rng => nextDay({ ...watched, rng }));
    const hurt = after.filter(s => !s.turf.harlem!.informant);
    const fed = after.filter(s => s.turf.harlem!.informant?.fed);
    expect([hurt.length > 5, fed.length > 5]).toEqual([true, true]);
    for (const s of hurt) expect([s.notices.some(n => n.type === 'informant'), s.muscle[0].watching, s.turf.harlem!.runnerAgain]).toEqual([true, undefined, 26]);
    for (const s of fed) expect([s.notices.some(n => n.type === 'informant'), s.log.some(l => l.day === 21 && /Peanut|Dex/.test(l.text))]).toEqual([false, false]);
  });
});

describe('fake numbers', () => {
  const fed = { strength: 0.5, income: 0.6, backup: 0.5 };
  const heard = seeds(300).map(rng => latest(nextDay(play(found({ talked: 10, fed }, { rng }), move('payRunner')))));
  const honest = latest(nextDay(play(found({ talked: 10 }), move('payRunner'))));

  test('agree with each other, and make the crew sound weaker', () => {
    expect(heard.every(r => inside(r.strength!, 40) && inside(r.income!, 96000) && inside(r.backup!, 30))).toBe(true);
    expect(heard.every(r => r.strength![1] < 80)).toBe(true);
    for (const [low, high] of Object.values(RUNNERS.fake)) expect(low < high && high < 1).toBe(true);
  });

  test('look like any other answer', () => {
    expect(Object.keys(heard[0]).sort()).toEqual(Object.keys(honest).sort());
    expect(heard[0].strength![1] - heard[0].strength![0]).toBe(honest.strength![1] - honest.strength![0]);
  });

  test('follow the crew, so they stay lower after a beating too', () => {
    const s = found({ talked: 10, fed });
    s.turf.harlem!.strength = 44;
    expect(inside(latest(nextDay(play(s, move('payRunner')))).strength!, 22)).toBe(true);
  });
});

describe('a second opinion from your consigliere', () => {
  const boss = (connections: number, id = 90) => ({ id, name: 'Mr. Feldman', skill: 60, connections, knows: null, since: 20 });
  const knowing = seeds(400).findIndex((_, id) => hasOwnSource(boss(60, id), 'harlem'));
  const stranger = seeds(400).findIndex((_, id) => !hasOwnSource(boss(100, id), 'harlem'));
  const ask: Move = { type: 'askSource', place: 'harlem', from: 'consigliere' };
  const opinions = (informant: Partial<Informant>, id: number) => seeds(800).map(rng => latest(nextDay(play(found({ talked: 20, ...informant }, { rng, consigliere: boss(60, id) }), ask))).opinion);

  test('better connections mean somebody in more crews, and never lose one', () => {
    const knows = (connections: number) => share(seeds(2000), id => hasOwnSource(boss(connections, id), 'harlem'));
    near(knows(20), 0.12);
    near(knows(100), 0.6);
    for (let id = 0; id < 200; id++) if (hasOwnSource(boss(40, id), 'park')) expect(hasOwnSource(boss(100, id), 'park')).toBe(true);
  });

  test('is right as often as the rest of his advice', () => {
    near(share(opinions({}, knowing), o => o!.trust), 0.77);
    near(share(opinions({ fed: { strength: 0.5, income: 0.5, backup: 0.5 } }, knowing), o => !o!.trust), 0.77);
  });

  test('without a source of his own, he says nothing about it', () => {
    expect(opinions({}, stranger).every(o => o === undefined)).toBe(true);
  });
});

test('it ends when they work for you, and your guard comes back', () => {
  const s = found({ talked: 19, next: 30 }, { muscle: [guard(1, { watching: 'harlem' })] });
  Object.assign(s.turf.harlem!, { status: 'paying', strength: 1 });
  const joined = play(s, { type: 'bringIn', place: 'harlem' });
  expect([joined.turf.harlem!.status, joined.turf.harlem!.informant, joined.muscle[0].watching]).toEqual(['joined', undefined, undefined]);
});

test('a small wrong answer is still far off', () => expect(STREET_MONEY.wrong.strength.off[0]).toBeGreaterThan(RUNNERS.rough.half));

test('a save from version 34 can send somebody right away', () => {
  const run = structuredClone(startRun(0, 5));
  Object.assign(run, { rules: 34 });
  Object.assign(run.state, { stage: 'crew', day: 24, cash: 1e6, muscle: [guard(1)] });
  expect(applyMove(restoreRun(run)!.state, send(1))).not.toBeNull();
});
