import { describe, expect, test } from 'vitest';
import { SOURCES } from '../src/game/config/turf';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { seriousOffer } from '../src/game/turf/streetMoney';
import { sourcePrice } from '../src/game/turf/sources';
import type { CrewReport, GameState, PlaceId, Range, RuskState, Source, Turf } from '../src/game/types';

const game = (rusk: Partial<RuskState> = {}, more: Partial<GameState> = {}, turf: Partial<Turf> = {}): GameState => {
  const s: GameState = { ...newGame(0, 3), stage: 'crew', day: 20, cash: 3e6, debt: 0, consigliere: { id: 90, name: 'Mr. Feldman', connections: 0, skill: 60, since: 20 }, ...more };
  const harlem: Turf = { ...s.turf.harlem!, strength: 60, start: 60, backup: 45, weekly: 120000, ...turf };
  return { ...s, rusk: { ...s.rusk, met: true, nextMeet: 999, ...rusk }, turf: { ...s.turf, harlem } };
};
const respected = (level: number): Partial<GameState> => {
  const { standing } = newGame(0, 3);
  return { standing: { ...standing, harlem: { level, since: 20 } } };
};
const ask = (from: Source, place: PlaceId = 'harlem'): Move => ({ type: 'askSource', place, from });
const play = (s: GameState, move: Move) => applyMove(s, move)!;
const nextDay = (s: GameState) => play({ ...s, pending: [], notices: [], stars: 0 }, { type: 'travel', to: s.at === 'park' ? 'bronx' : 'park' });
const inside = ([low, high]: Range, n: number) => n >= low && n <= high;
const hear = (s: GameState, from: Source) => nextDay(play(s, ask(from))).turf.harlem!.reports![0];
const many = (s: GameState, from: Source) => Array.from({ length: 700 }, (_, i) => hear({ ...s, rng: i * 7919 }, from));
/** How often it was right. They could have hired overnight, but the report comes first. */
const right = (list: CrewReport[], truth = 60) => list.filter(r => inside(r.strength!, truth)).length / list.length;

describe('who you can ask', () => {
  test('Rusk charges half a serious offer, gets a little more on you, and looks into one crew a week', () => {
    const s = game();
    expect(sourcePrice(s, 'rusk')).toBe(seriousOffer(s, 'crew') / 2);
    const after = play(s, ask('rusk'));
    expect([s.cash - after.cash, after.rusk.leverage - s.rusk.leverage]).toEqual([sourcePrice(s, 'rusk'), SOURCES.rusk.leverage]);
    expect(applyMove(after, ask('rusk', 'brooklyn'))).toBeNull();
    expect(applyMove({ ...after, day: 27 }, ask('rusk', 'brooklyn'))).not.toBeNull();
    expect(applyMove(game({ met: false }), ask('rusk'))).toBeNull();
    expect(applyMove(game({ dead: true }), ask('rusk'))).toBeNull();
  });

  test('he works for free once you own him', () => {
    const s = game({ owned: true, mood: 0 });
    const after = play(s, ask('rusk'));
    expect([after.cash, after.rusk.leverage]).toEqual([s.cash, s.rusk.leverage]);
    expect(right(many(s, 'rusk'))).toBeGreaterThan(0.74);
  });

  test('your consigliere looks into one crew at a time, and not from a sit-down', () => {
    const after = play(game(), ask('consigliere'));
    expect([applyMove(after, ask('consigliere', 'brooklyn')), applyMove({ ...after, day: 25 }, ask('consigliere', 'brooklyn')) !== null]).toEqual([null, true]);
    expect(applyMove(game({}, { sitDowns: { away: { who: 'brooklyn', ask: 'peace', backOn: 22 }, homeUntil: 0, refused: {} } }), ask('consigliere'))).toBeNull();
    expect(applyMove(game({}, { consigliere: null }), ask('consigliere'))).toBeNull();
  });

  test('the neighborhood waits a week for each crew, and needs respect', () => {
    const after = play(game(), ask('hood'));
    expect(applyMove(after, ask('hood'))).toBeNull();
    expect(applyMove(after, ask('hood', 'brooklyn'))).not.toBeNull();
    expect(applyMove(game({}, respected(2)), ask('hood'))).toBeNull();
  });

  test('nobody has anything to add on a crew you already know', () => {
    expect(applyMove(game({}, {}, { status: 'joined' }), ask('hood'))).toBeNull();
    expect(applyMove(game({}, {}, { status: 'war', open: true }), ask('hood'))).toBeNull();
  });
});

describe('what they know', () => {
  const knows = ({ strength, income, backup }: CrewReport) => [!!strength, !!income, !!backup];
  test('each one knows different things', () => {
    expect(knows(hear(game(), 'rusk'))).toEqual([true, false, true]);
    expect(knows(hear(game(), 'consigliere'))).toEqual([true, true, false]);
    expect([3, 6, 9].map(level => knows(hear(game({}, respected(level)), 'hood')))).toEqual([[true, false, false], [true, true, false], [true, true, true]]);
  });

  test('says who and where', () => {
    expect(hear(game(), 'consigliere').who).toBe('Mr. Feldman');
    expect(hear(game(), 'hood').who).toMatch(/ in Harlem$/);
  });

  test('is right as often as it says', () => {
    const near = (n: number, odds: number) => expect(Math.abs(n - odds)).toBeLessThan(0.06);
    near(right(many(game({ mood: 60 }), 'rusk')), 0.8);
    near(right(many(game({ mood: 40 }), 'rusk')), 0.65);
    near(right(many(game(), 'consigliere')), 0.77);
    for (const [level, odds] of [[3, 0.55], [6, 0.7], [9, 0.85]]) near(right(many(game({}, respected(level)), 'hood')), odds);
  });

  test('an angry Rusk mostly lies, and makes them sound weaker', () => {
    const heard = many(game({ mood: 10 }), 'rusk');
    expect(Math.abs(right(heard) - 0.25)).toBeLessThan(0.06);
    const lies = heard.filter(r => !inside(r.strength!, 60));
    expect(lies.every(r => r.strength![1] < 60)).toBe(true);
    expect(heard.filter(r => !inside(r.backup!, 45)).every(r => r.backup![1] < 45)).toBe(true);
  });

  test('it counts how he felt when you asked', () => {
    const asked = play(game({ mood: 60 }), ask('rusk'));
    expect([asked.turf.harlem!.asked!.rusk!.got.truth, asked.turf.harlem!.asked!.rusk!.lying]).toEqual([0.8, undefined]);
  });
});

test('nobody gets back to you if they are gone by then', () => {
  const asked = play(play(game(), ask('rusk')), ask('consigliere'));
  const heard = nextDay({ ...asked, consigliere: null, rusk: { ...asked.rusk, dead: true } });
  expect([heard.turf.harlem!.reports, heard.turf.harlem!.asked]).toEqual([undefined, {}]);
});

test('a save from version 33 can ask right away', () => {
  const run = structuredClone(startRun(0, 5));
  Object.assign(run, { rules: 33 });
  Object.assign(run.state, { stage: 'crew', day: 24, cash: 1e6 });
  expect(applyMove(restoreRun(run)!.state, ask('hood'))).not.toBeNull();
});
