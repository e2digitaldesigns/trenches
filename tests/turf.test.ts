import { describe, expect, test } from 'vitest';
import { TURF, rivalAt } from '../src/game/config/turf';
import { dailySales } from '../src/game/crew/posts';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { might } from '../src/game/turf/might';
import { hitOdds } from '../src/game/turf/turf';
import { talkChance } from '../src/game/turf/turfDay';
import type { GameState, Guard, Runner, Turf } from '../src/game/types';
import { talent } from './people';

const runner = (id: number, place: 'harlem' | 'bronx' = 'harlem'): Runner => ({
  ...talent, id, name: `Runner ${id}`, skill: 60, smarts: 100, share: 0.15, loyalty: 90, hiredOn: 1, rep: 3,
  post: { place, good: 'heroin', stock: 400, paid: 4000 }, reports: [], goals: [], skimmed: 0,
});
const guard = (id: number): Guard => ({ ...talent, id, name: `Guard ${id}`, strength: 100, wage: 100, guards: null });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 3), stage: 'crew', day: 20, cash: 3e6, debt: 0, crew: [runner(1)], ...more });
const withTurf = (s: GameState, turf: Partial<Turf>): GameState => ({ ...s, turf: { ...s.turf, harlem: { ...s.turf.harlem!, ...turf } } });

function play(s: GameState, ...moves: Move[]): GameState {
  return moves.reduce((state, move) => {
    const next = applyMove(state, move);
    if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
    return next;
  }, s);
}

describe('meeting the boss', () => {
  test('nobody cares about your coat, but a runner on his corners gets a visit', () => {
    expect(play(game({ crew: [runner(1, 'bronx')] }), { type: 'travel', to: 'harlem' }).pending.some(p => p.type === 'turf')).toBe(false);
    const met = play(game(), { type: 'travel', to: 'park' });
    expect(met.pending[0]).toEqual({ type: 'turf', place: 'harlem' });
  });

  test('paying him costs his cut of what the runner hands over', () => {
    const paying = withTurf(game(), { status: 'paying' });
    const days = Array.from({ length: 20 }, (_, i) => play({ ...paying, rng: i * 7919 }, { type: 'travel', to: 'park' })).filter(a => a.report.crew > 0 && !a.pending.length);
    expect(days.length).toBeGreaterThan(0);
    for (const day of days) expect(day.books.days[0].turf).toBeLessThan(0);
  });

  test('splitting or a war sells less, and taking over sells more', () => {
    const r = runner(1);
    const at = (status: Turf['status']) => dailySales(withTurf(game(), { status }), r, r.post!);
    expect(at('split')).toBeCloseTo(at('paying') * TURF.split);
    expect(at('war')).toBeLessThan(at('paying'));
    expect(at('gone')).toBeGreaterThan(at('paying'));
  });

  test('Wolfie won\u2019t split his corners', () => {
    const s: GameState = { ...game({ crew: [{ ...runner(1), post: { ...runner(1).post!, place: 'coney' } }] }), pending: [{ type: 'turf', place: 'coney' }] };
    expect(applyMove(s, { type: 'turf', choice: 'split' })).toBeNull();
    expect(rivalAt('coney')!.splits).toBe(false);
  });

  test('pulling out sends the runner home, and refusing starts a war', () => {
    const s: GameState = { ...game(), pending: [{ type: 'turf', place: 'harlem' }] };
    expect(play(s, { type: 'turf', choice: 'leave' }).crew[0].post).toBeNull();
    expect(play(s, { type: 'turf', choice: 'refuse' }).turf.harlem!.status).toBe('war');
  });
});

describe('war', () => {
  test('hitting a crew brings the cops, and enough hits finish them', () => {
    let s = withTurf(game({ muscle: [guard(5), guard(6), guard(7)] }), { status: 'war', strength: 25 });
    expect(hitOdds(s, s.turf.harlem!)).toBeGreaterThan(0.7);
    for (let i = 0; i < 12 && s.turf.harlem!.status === 'war'; i++) {
      s = play({ ...s, rng: i * 31 + 1, stars: 0 }, { type: 'hitCrew', place: 'harlem' });
      expect(s.stars).toBeGreaterThanOrEqual(TURF.hitStars);
      s = { ...s, day: s.day + TURF.hitGap };
    }
    expect(s.turf.harlem!.status).toBe('gone');
    expect(s.record.crewsTaken).toBe(1);
  });

  test('you have to wait between hits', () => {
    const s = play(withTurf(game({ muscle: [guard(5)] }), { status: 'war' }), { type: 'hitCrew', place: 'harlem' });
    expect(applyMove(s, { type: 'hitCrew', place: 'harlem' })).toBeNull();
  });

  test('a crew at war goes after your runners', () => {
    const war = withTurf(game(), { status: 'war' });
    const hit = Array.from({ length: 60 }, (_, i) => play({ ...war, rng: i * 7919 + 3 }, { type: 'travel', to: 'park' })).filter(a => a.notices.some(n => n.type === 'turfHit'));
    expect(hit.length).toBeGreaterThan(3);
  });

  test('peace costs money and puts you back to paying his cut', () => {
    const s = play(withTurf(game(), { status: 'war', strength: 40 }), { type: 'makePeace', place: 'harlem' });
    expect(s.turf.harlem!.status).toBe('paying');
    expect(s.cash).toBe(3e6 - 40 * TURF.peacePer);
  });
});

describe('bringing a crew in', () => {
  test('takes a deal first and enough strength', () => {
    const weak = withTurf(game(), { status: 'paying', strength: 60 });
    expect(might(weak)).toBeLessThan(60);
    expect(applyMove(weak, { type: 'bringIn', place: 'harlem' })).toBeNull();
    expect(applyMove(withTurf(game({ muscle: [guard(5), guard(6)] }), { status: 'war', strength: 30 }), { type: 'bringIn', place: 'harlem' })).toBeNull();
    const joined = play(withTurf(game({ muscle: [guard(5), guard(6)] }), { status: 'paying', strength: 30 }), { type: 'bringIn', place: 'harlem' });
    expect(joined.turf.harlem!.status).toBe('joined');
  });

  test('a crew that works for you buys from your stash', () => {
    const joined = withTurf(game({ crew: [], stash: { ...newGame(0, 3).stash, heroin: 500 }, stashPaid: { ...newGame(0, 3).stashPaid, heroin: 3000 }, stashSpace: 1000 }), { status: 'joined', loyalty: 80 });
    const day = play(joined, { type: 'travel', to: 'park' });
    expect(day.stash.heroin).toBeLessThan(500);
    expect(day.books.days[0].dealers).toBeGreaterThan(0);
  });

  test('cheap prices raise loyalty and steep ones lower it', () => {
    const joined = withTurf(game({ crew: [], stash: { ...newGame(0, 3).stash, heroin: 500 }, stashSpace: 1000 }), { status: 'joined', loyalty: 50 });
    const after = (price: 'low' | 'high') => play(play(joined, { type: 'crewPrice', place: 'harlem', price }), { type: 'travel', to: 'park' }).turf.harlem!.loyalty;
    expect(after('low')).toBeGreaterThan(50);
    expect(after('high')).toBeLessThan(50);
  });

  test('when one gets arrested, even a disloyal boss rarely gives you up', () => {
    const joined = withTurf(game({ crew: [], stars: 0 }), { status: 'joined', loyalty: 0 });
    const days = Array.from({ length: 1500 }, (_, i) => play({ ...joined, rng: i * 7919 + 11 }, { type: 'travel', to: 'park' })).filter(a => a.notices.some(n => n.type === 'crewArrest'));
    expect(days.length).toBeGreaterThan(0);
    const talked = days.filter(day => day.stars >= TURF.talkStars).length;
    expect(talked).toBeGreaterThan(0);
    expect(talked / days.length).toBeLessThan(0.45);
    expect(talkChance({ ...joined.turf.harlem!, loyalty: 0 })).toBe(TURF.mostTalk);
  });
});

test('older saves get the five crews', () => {
  const run = structuredClone(startRun(0, 5));
  delete (run.state as Partial<GameState>).turf;
  expect(Object.keys(restoreRun(run)!.state.turf)).toEqual(['harlem', 'park', 'midtown', 'brooklyn', 'coney']);
});
