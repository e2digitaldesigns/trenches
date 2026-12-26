import { describe, expect, test } from 'vitest';
import { CONNECTIONS, TIES, TIE_KINDS } from '../src/game/config/connections';
import { RUNNERS, STREET_MONEY } from '../src/game/config/turf';
import { bestConnected, everyone, rollTie, streetReach } from '../src/game/crew/connections';
import { rollFaces } from '../src/game/crew/workDay';
import { topConnections } from '../src/game/crew/lawyer';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { runnerQuality } from '../src/game/turf/informants';
import { bestOffer, offerSize, quality, seriousOffer } from '../src/game/turf/streetMoney';
import type { GameState, Guard, Range, Runner, Tie, Turf } from '../src/game/types';
import { counsel, talent } from './people';

const tie = (more: Partial<Tie> = {}): Tie => ({ place: 'harlem', name: 'Peanut', how: 'brother', ...more });
const runner = (more: Partial<Runner> = {}): Runner => ({ ...talent, id: 7, name: 'Dee', skill: 60, share: 0.15, rep: 3, loyalty: 80, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0, ...more });
const guard = (id: number, more: Partial<Guard> = {}): Guard => ({ ...talent, id, name: `G${id}`, strength: 60, wage: 100, guards: null, ...more });
const game = (more: Partial<GameState> = {}, turf: Partial<Turf> = {}): GameState => {
  const s: GameState = { ...newGame(0, 3), stage: 'crew', day: 20, cash: 3e6, debt: 0, crew: [runner({ knows: tie() })], muscle: [guard(1)], ...more };
  return { ...s, turf: { ...s.turf, harlem: { ...s.turf.harlem!, strength: 80, start: 80, backup: 60, weekly: 160000, ...turf } } };
};
const call: Move = { type: 'callTie', place: 'harlem', person: 7 };
const cut: Move = { type: 'cutTie', person: 7 };
const at = { place: 'harlem' as const };
const play = (s: GameState, m: Move) => applyMove(s, m)!;
const nextDay = (s: GameState) => play({ ...s, pending: [], notices: [], stars: 0 }, { type: 'travel', to: s.at === 'park' ? 'bronx' : 'park' });
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i * 7919);
const share = <T>(list: T[], is: (one: T) => boolean) => list.filter(is).length / list.length;
const near = (n: number, odds: number, off = 0.05) => expect(Math.abs(n - odds)).toBeLessThan(off);
const inside = ([low, high]: Range, n: number) => n >= low && n <= high;

describe('money on the street', () => {
  const offer = seriousOffer(game(), 'crew');
  test('goes up to half again as far, and only the best-connected person counts', () => {
    const s = game({ crew: [runner({ connections: 40 })], lawyers: [{ ...counsel, connections: 100 }] });
    expect([bestConnected(s)!.name, streetReach(s), streetReach(game({ crew: [], muscle: [] }))]).toEqual([counsel.name, 1.5, 1]);
    expect(offerSize(s, 'crew', offer)).toBeCloseTo(1.5);
    expect(quality(offerSize(s, 'crew', offer)).truth).toBeCloseTo(0.825);
    expect(quality(offerSize(s, 'crew', bestOffer(s, 'crew'))).truth).toBeCloseTo(STREET_MONEY.top.truth);
    expect(bestOffer(s, 'crew')).toBeLessThan(offer * STREET_MONEY.most);
  });

  test('it is the same rating lawyers always had, and nobody else helps in court', () => {
    expect(topConnections(game({ crew: [runner({ connections: 100 })], lawyers: [{ ...counsel, connections: 40 }] }))).toBe(0.4);
  });

  test('counts when you pay, so they are right as often as it says', () => {
    const s = game({ crew: [runner({ connections: 100 })] });
    const heard = seeds(1200).map(rng => nextDay(play({ ...s, rng }, { type: 'streetMoney', ...at, about: 'crew', amount: offer })).turf.harlem!.reports![0]);
    near(share(heard, r => inside(r.strength!, 80)), 0.825);
  });
});

describe('who they know', () => {
  test('everyone who looks for work has connections, and some know somebody', () => {
    const s = game();
    const met = Array.from({ length: 150 }, () => { rollFaces(s); return [...s.candidates, ...s.driverCandidates, ...s.muscleCandidates, s.lawyerCandidate!, s.consigliereCandidate!]; }).flat();
    expect(met.every(p => p.connections >= 20 && p.connections <= 100 && p.knows !== undefined)).toBe(true);
    near(share(met, p => !!p.knows), 0.18);
  });

  test('better connections mean a better chance, up to 3 in 10', () => {
    const odds = (n: number) => share(seeds(3000), rng => !!rollTie({ rng }, n, []));
    near(odds(100), CONNECTIONS.knows, 0.03);
    near(odds(20), CONNECTIONS.knows / 5, 0.03);
  });

  test('often from where they grew up', () => {
    const known = seeds(6000).map(rng => rollTie({ rng }, 100, [], 'coney')).filter(t => !!t);
    near(share(known, t => t.place === 'coney'), 0.6);
  });
});

describe('a way in', () => {
  test('they pick up right away, and it takes no guard', () => {
    const s = play(game({ muscle: [] }), call);
    expect(s.turf.harlem!.informant).toEqual({ name: 'Peanut', through: 7, how: 'brother' });
    expect(applyMove(s, call)).toBeNull();
    expect(applyMove(game({}, { status: 'joined' }), call)).toBeNull();
    expect(applyMove(game(), { ...call, place: 'brooklyn' })).toBeNull();
    expect(applyMove(game({}, { runnerAgain: 22 }), call)).toBeNull();
  });

  test('the closer they are, the more you get, and the more they get', () => {
    const truths = TIE_KINDS.map(how => runnerQuality('pay', { name: 'Peanut', how }).truth);
    expect(truths).toEqual([...truths].sort((a, b) => b - a));
    expect(TIE_KINDS.map(k => TIES[k].asks)).toEqual([...TIE_KINDS.map(k => TIES[k].asks)].sort((a, b) => b - a));
    expect(TIE_KINDS.every(how => runnerQuality('protect', { name: 'x', how }).truth <= 0.95 + 1e-9)).toBe(true);
    expect(runnerQuality('pay', { name: 'Peanut' }).truth).toBe(RUNNERS.pay.truth);
  });

  test.each([['brother', 0.9], ['school', 0.83]] as const)('a %s is right about as often as it says', (how, odds) => {
    const s = play(game({ crew: [runner({ knows: tie({ how }) })] }), call);
    const heard = seeds(1500).map(rng => nextDay(play({ ...s, rng }, { type: 'payRunner', ...at })).turf.harlem!.reports![0]);
    near(share(heard, r => inside(r.strength!, 80)), odds, 0.035);
    near(share(heard, r => inside(r.backup!, 60)), odds, 0.035);
  });

  test('it ends if your person leaves', () => {
    const s = nextDay(play(play(game(), call), { type: 'fire', id: 7 }));
    expect([s.turf.harlem!.informant, s.notices.some(n => n.type === 'informant')]).toEqual([undefined, true]);
  });

  test('roughing them up costs you a runner\'s loyalty, and the person', () => {
    const s = play(play(game(), call), { type: 'roughUpRunner', ...at });
    expect([s.crew[0].loyalty, s.crew[0].knows]).toEqual([60, null]);
  });

  test('so does getting them hurt', () => {
    const s = game({}, { informant: { name: 'Peanut', through: 7, how: 'brother', talked: 19 } });
    const hurt = seeds(1500).map(rng => nextDay({ ...s, rng })).filter(a => !a.turf.harlem!.informant);
    expect(hurt.length).toBeGreaterThan(5);
    for (const a of hurt) expect(a.crew[0].knows).toBeNull();
    expect(Math.max(...hurt.map(a => a.crew[0].loyalty))).toBeLessThanOrEqual(61);
  });
});

describe('it works both ways', () => {
  test('they start asking about you, and nothing tells you', () => {
    const after = seeds(6000).map(rng => nextDay(game({ rng })));
    const asking = after.filter(s => s.crew[0].knows?.leaks);
    near(asking.length / after.length, TIES.brother.asks, 0.006);
    expect(asking.some(s => s.notices.some(n => n.type === 'informant'))).toBe(false);
  });

  test('a crew that hears about you comes more often in a war, and you hear why once', () => {
    const war = (leaks: boolean) => seeds(3000).map(rng => nextDay(game({ rng, health: 100, crew: [runner({ knows: tie({ leaks }) })], muscle: [] }, { status: 'war' })));
    const hits = (list: GameState[]) => share(list, s => s.health < 100);
    const [quiet, loud] = [war(false), war(true)];
    near(hits(loud) / hits(quiet), CONNECTIONS.leaks, 0.25);
    const [hit] = loud.filter(s => s.health < 100);
    expect([hit.notices.filter(n => n.type === 'informant').length, hit.crew[0].knows!.told]).toEqual([1, true]);
    expect(quiet.filter(s => !s.crew[0].knows!.leaks).some(s => s.notices.some(n => n.type === 'informant'))).toBe(false);
  });

  test('telling them to stay away ends it both ways', () => {
    const s = play(play(game(), call), cut);
    expect([s.crew[0].knows, s.crew[0].loyalty, s.turf.harlem!.informant]).toEqual([null, 70, undefined]);
    expect(applyMove(s, cut)).toBeNull();
  });
});

test('a save from version 35 gives everyone connections, the same ones every time', () => {
  const run = structuredClone(startRun(0, 5));
  Object.assign(run, { rules: 35 });
  const old = <T extends object>(person: T) => { const copy: Partial<GameState['crew'][0]> = { ...person }; delete copy.connections; delete copy.knows; return copy as T; };
  Object.assign(run.state, {
    stage: 'crew', day: 24, cash: 1e6, crew: [old(runner())], muscle: [1, 2, 3, 4, 5, 6, 8, 9].map(id => old(guard(id))), consigliere: { id: 90, name: 'Mr. Feldman', skill: 60 },
    lawyers: [{ ...counsel, connections: 73, knows: undefined }],
  });
  const once = restoreRun(run)!;
  const people = everyone(once.state);
  expect(people.length).toBe(11);
  expect(people.every(p => p.connections >= 20 && p.knows !== undefined)).toBe(true);
  expect(once.state.lawyers[0].connections).toBe(73);
  expect(restoreRun(run)!.state).toEqual(once.state);
  expect(restoreRun(structuredClone(once))!.state).toEqual(once.state);
});
