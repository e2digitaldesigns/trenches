import { describe, expect, test } from 'vitest';
import { CREW_ROLL, INTEL, TURF } from '../src/game/config/turf';
import { applyMove } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { backupRange, crewRange, isKnown, look, oddsRange, reachRange, strengthRange, turnedDown } from '../src/game/turf/guess';
import { joinPrice, newTurf, peacePrice, weeksFor } from '../src/game/turf/turf';
import type { CrewReport, GameState, Guard, Turf } from '../src/game/types';
import { talent } from './people';

const crews = Array.from({ length: 2000 }, (_, seed) => Object.values(newTurf(seed))).flat();
const guard = (id: number): Guard => ({ ...talent, id, name: `Guard ${id}`, strength: 100, wage: 100, guards: null });
const game = (turf: Partial<Turf> = {}, more: Partial<GameState> = {}): GameState => {
  const s: GameState = { ...newGame(0, 3), stage: 'crew', day: 20, cash: 3e6, debt: 0, ...more };
  return { ...s, turf: { ...s.turf, harlem: { ...s.turf.harlem!, ...turf } } };
};
const inside = ([low, high]: readonly [number, number], n: number) => n >= low && n <= high;

describe('a new game', () => {
  test('rolls every crew, the same way for the same seed', () => {
    const all = crews.map(t => t.start);
    expect([Math.min(...all), Math.max(...all)]).toEqual([...CREW_ROLL.strength]);
    expect(newTurf(5)).toEqual(newTurf(5));
    expect(newTurf(5)).not.toEqual(newTurf(6));
  });

  test('tells you nothing about any of them', () => {
    const s = game();
    for (const turf of Object.values(s.turf)) expect([strengthRange(s, turf), backupRange(turf), crewRange(s, turf), oddsRange(s, turf, []), reachRange(s, 'harlem', turf)]).toEqual([null, null, null, null, null]);
  });

  test('the price does not give their strength away', () => {
    const close = crews.filter(t => t.strength >= 48 && t.strength <= 52).map(peacePrice);
    expect(Math.max(...close) / Math.min(...close)).toBeGreaterThan(2.5);
  });

  test('or what they make: every boss wants his own number of weeks', () => {
    const weeks = crews.map(t => joinPrice(t) / t.weekly);
    const [least, most] = TURF.worthWeeks;
    expect(Math.min(...weeks)).toBeGreaterThanOrEqual(least);
    expect(Math.min(...weeks)).toBeLessThan(least + 0.1);
    expect(Math.max(...crews.map(t => t.weeks))).toBeLessThanOrEqual(most);
    expect(Math.max(...crews.map(t => t.weeks))).toBeGreaterThan(most - 0.1);
    expect(Math.abs(crews.reduce((sum, t) => sum + t.weeks, 0) / crews.length - 5)).toBeLessThan(0.05);
    expect(new Set(Object.values(newTurf(5)).map(t => t.weeks)).size).toBe(5);
    for (const t of crews.slice(0, 200)) expect(Math.abs(peacePrice(t) / joinPrice(t) - TURF.peaceShare)).toBeLessThan(0.05);
  });
});

describe('what you think you know', () => {
  const known: CrewReport = { id: 1, from: 'fight', who: 'Your people', day: 20, about: 20, strength: [40, 64] };

  test('is close when you get a look, and usually right', () => {
    const looks = Array.from({ length: 2000 }, (_, i) => look({ rng: i * 7919 }, 60));
    for (const [low, high] of looks) expect(high - low).toBeLessThanOrEqual(24);
    const right = looks.filter(range => inside(range, 60)).length / looks.length;
    expect(right).toBeGreaterThan(0.8);
    expect(right).toBeLessThan(0.95);
  });

  test('gets old, until you do not know enough again', () => {
    const s = game({ reports: [known], warred: true });
    const on = (day: number) => strengthRange({ ...s, day }, s.turf.harlem!);
    expect([on(20), on(30), on(42), on(44)]).toEqual([[40, 64], [40, 69], [40, 75], null]);
  });

  test('the odds are a range too, worst case first', () => {
    const s = game({ reports: [known] }, { muscle: [guard(1)] });
    const [worst, best] = oddsRange(s, s.turf.harlem!, s.muscle)!;
    expect(worst).toBeLessThan(best);
    expect(best).toBeLessThanOrEqual(TURF.bestOdds);
  });

  const hits = (s: GameState) => Array.from({ length: 60 }, (_, i) => applyMove({ ...s, rng: i * 7919 }, { type: 'hitCrew', place: 'harlem' })!);
  const team = { muscle: [guard(1), guard(2), guard(3)] };

  test('comes from winning a fight, and not from losing one', () => {
    const s = game({ status: 'war', strength: 95, start: 95 }, team);
    const [won, lost] = [hits(s).filter(a => a.turf.harlem!.strength < 95), hits(s).filter(a => a.turf.harlem!.strength === 95)];
    expect(Math.min(won.length, lost.length)).toBeGreaterThan(5);
    for (const a of won) {
      expect(strengthRange(a, a.turf.harlem!)).not.toBeNull();
      expect(peacePrice(a.turf.harlem!)).toBeLessThan(peacePrice(s.turf.harlem!));
    }
    for (const a of lost) expect(strengthRange(a, a.turf.harlem!)).toBeNull();
  });

  test('their supplier\u2019s people come first', () => {
    const s = game({ status: 'war', strength: 95, start: 95, helpOn: 19, help: 60, backup: 60 }, team);
    for (const a of hits(s).filter(a => a.turf.harlem!.help! < 60)) {
      const { helpGuess, reports } = a.turf.harlem!;
      expect([helpGuess !== undefined, reports!.map(r => r.strength)]).toEqual([true, [undefined]]);
      expect(crewRange(a, a.turf.harlem!)).toBeNull();
    }
    const last = hits(game({ ...s.turf.harlem!, help: 1 }, team)).filter(a => a.turf.harlem!.help === 0);
    expect(last.length).toBeGreaterThan(5);
    for (const a of last) expect(crewRange(a, a.turf.harlem!)).toEqual(strengthRange(a, a.turf.harlem!));
  });

  test('being turned down tells you one thing', () => {
    const s = game({ reports: [known] });
    turnedDown(s.turf.harlem!, 50);
    expect([strengthRange(s, s.turf.harlem!), s.turf.harlem!.above]).toEqual([[51, 64], 50]);
    turnedDown(s.turf.harlem!, 70);
    expect([strengthRange(s, s.turf.harlem!), s.turf.harlem!.above]).toEqual([null, 70]);
  });

  test('wide guesses from the first try at this count as nothing', () => {
    const s = game({ reports: [{ ...known, strength: [22, 92] }] });
    expect(INTEL.widest).toBeLessThan(70);
    expect(strengthRange(s, s.turf.harlem!)).toBeNull();
  });

  test('you know a crew that works for you', () => {
    const { harlem } = game({ status: 'joined', strength: 61 }).turf;
    expect([isKnown(harlem!), strengthRange(game(), harlem!)]).toEqual([true, [61, 61]]);
  });
});

describe('a save from before', () => {
  const old = (status: Turf['status'], more: object = {}) => {
    const run = structuredClone(startRun(0, 5));
    Object.assign(run, { rules: 31 });
    const before = (strength: number, s = 'quiet') => ({ status: s, strength, loyalty: 65, price: 'fair', warred: false, jailedUntil: 0, nextHit: 0 });
    Object.assign(run.state, { stage: 'crew', day: 124, cash: 7e6, turf: { harlem: { ...before(22, status), ...more }, park: before(49), midtown: before(84), brooklyn: before(69), coney: before(54) } });
    return restoreRun(run)!.state;
  };

  test('keeps every crew as strong as it was, and stops showing the number', () => {
    const { turf } = old('paying');
    expect(Object.values(turf).map(t => [t.strength, t.start, t.backup])).toEqual([[22, 45, 40], [49, 30, 20], [84, 65, 60], [69, 50, 45], [54, 35, 25]]);
    expect(Object.values(turf).some(isKnown)).toBe(false);
    const { weekly, weeks } = turf.harlem!;
    expect([weekly, weeks]).toEqual([44000, weeksFor(5, 'harlem')]);
  });

  test('from before bosses had their own price gets one, the same every time you load it', () => {
    const run = structuredClone(startRun(0, 5));
    for (const t of Object.values(run.state.turf)) delete (t as Partial<Turf>).weeks;
    const load = () => Object.values(restoreRun({ ...run, rules: 36 })!.state.turf).map(t => t.weeks);
    expect(load()).toEqual(load());
    expect(load()).toEqual(Object.values(newTurf(5)).map(t => t.weeks));
  });

  test('a war already going keeps its real numbers until it is over', () => {
    const s = old('war', { warred: true, helpOn: 100, help: 40 });
    const { harlem } = s.turf;
    expect([crewRange(s, harlem!), backupRange(harlem!)]).toEqual([[62, 62], [40, 40]]);
    const peace = { ...applyMove({ ...s, pending: [] }, { type: 'makePeace', place: 'harlem' })!, pending: [] };
    const next = applyMove(peace, { type: 'travel', to: 'park' })!;
    expect(isKnown(next.turf.harlem!)).toBe(false);
    expect(strengthRange(next, next.turf.harlem!)).toEqual([22, 22]);
    expect(strengthRange({ ...next, day: next.day + 40 }, next.turf.harlem!)).toEqual([22, 42]);
    expect(strengthRange({ ...next, day: next.day + 80 }, next.turf.harlem!)).toBeNull();
  });

  test('loads the same way twice', () => {
    const once = old('war');
    const run = { ...startRun(0, 5), state: structuredClone(once) };
    expect(restoreRun(run)!.state.turf).toEqual(once.turf);
  });
});
