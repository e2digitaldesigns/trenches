import { describe, expect, test } from 'vitest';
import { TURF, rivalAt } from '../src/game/config/turf';
import { guardsOf } from '../src/game/crew/muscle';
import { dailySales } from '../src/game/crew/posts';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { might } from '../src/game/turf/might';
import { strengthRange } from '../src/game/turf/guess';
import { crewMight, hitOdds } from '../src/game/turf/turf';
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
    const s = play(withTurf(game(), { status: 'war', weekly: 100000 }), { type: 'makePeace', place: 'harlem' });
    expect(s.turf.harlem!.status).toBe('paying');
    expect(s.cash).toBe(3e6 - 100000 * TURF.worthWeeks * TURF.peaceShare);
  });
});

describe('bringing a crew in', () => {
  test('takes a deal first and enough strength', () => {
    const weak = withTurf(game(), { status: 'paying', strength: 60 });
    expect(might(weak)).toBeLessThan(60);
    const refused = play(weak, { type: 'bringIn', place: 'harlem' });
    expect([refused.turf.harlem!.status, refused.cash, refused.turf.harlem!.joinAgain]).toEqual(['paying', weak.cash, weak.day + TURF.joinRefused]);
    expect(refused.notices.some(n => n.type === 'joinRefused')).toBe(true);
    expect([strengthRange(refused, refused.turf.harlem!), refused.turf.harlem!.above]).toEqual([null, might(weak)]);
    expect(applyMove(refused, { type: 'bringIn', place: 'harlem' })).toBeNull();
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

describe('a war you can lose', () => {
  const travel = { type: 'travel', to: 'park' } as const;
  const days = (s: GameState, n: number) => Array.from({ length: n }, (_, i) => play({ ...s, rng: i * 7919 + 3 }, travel));

  test('they come for you even with nobody on their corners', () => {
    const away = withTurf(game({ crew: [], stash: { ...newGame(0, 3).stash, weed: 100 } }), { status: 'war' });
    const after = days(away, 200).filter(a => a.notices.some(n => n.type === 'turfHit'));
    expect(after.some(a => a.health < away.health)).toBe(true);
    expect(after.some(a => a.stash.weed < 100)).toBe(true);
    expect(days(withTurf(away, { status: 'paying' }), 200).some(a => a.notices.some(n => n.type === 'turfHit'))).toBe(false);
  });

  test('only the guards you send count, and nobody has them until they are back', () => {
    const s = withTurf(game({ muscle: [{ ...guard(5), guards: 'you' }, { ...guard(6), guards: 1 }] }), { status: 'war' });
    expect(hitOdds(s, s.turf.harlem!, [s.muscle[0]])).toBeLessThan(hitOdds(s, s.turf.harlem!));
    const sent = Array.from({ length: 40 }, (_, i) => play({ ...s, rng: i * 7919 }, { type: 'hitCrew', place: 'harlem', guards: [5] })).find(a => a.muscle.length === 2)!;
    expect(guardsOf(sent, 'you')).toHaveLength(0);
    expect(guardsOf(sent, 1)).toHaveLength(1);
    expect(guardsOf({ ...sent, day: s.day + TURF.hitGap }, 'you')).toHaveLength(1);
    expect(applyMove({ ...sent, turf: { ...sent.turf, park: { ...sent.turf.park!, status: 'war' } } }, { type: 'hitCrew', place: 'park', guards: [5] })).toBeNull();
    expect(applyMove(s, { type: 'hitCrew', place: 'harlem', guards: [99] })).toBeNull();
  });

  test('a losing crew gets muscle from its supplier once, and you go through them first', () => {
    const backup = 40;
    const called = play(withTurf(game({ crew: [] }), { status: 'war', strength: 22, start: 45, backup }), travel);
    expect(called.log.some(l => l.text.includes('40'))).toBe(false);
    expect(called.turf.harlem!.helpOn).toBe(called.day + TURF.help.days);
    const helped = { ...play({ ...called, pending: [] }, { type: 'travel', to: 'midtown' }), pending: [] };
    expect(crewMight(helped.turf.harlem!)).toBe(helped.turf.harlem!.strength + backup);
    const strong: GameState = { ...helped, muscle: [guard(5), guard(6), guard(7)] };
    const won = Array.from({ length: 40 }, (_, i) => play({ ...strong, rng: i * 7919 }, { type: 'hitCrew', place: 'harlem' })).find(a => a.turf.harlem!.help! < backup)!;
    expect(won.turf.harlem!.strength).toBe(helped.turf.harlem!.strength);
    expect(play(withTurf(helped, { help: 0 }), travel).turf.harlem!.help).toBe(0);
  });
});

describe('crews growing', () => {
  const strengthAfter = (s: GameState, days: number) => {
    for (let i = 0; i < days; i++) s = { ...play({ ...s, pending: [], health: 100 }, { type: 'travel', to: i % 2 ? 'bronx' : 'park' }), pending: [] };
    return s.turf.harlem!.strength;
  };

  test('a beaten crew builds back up', () => {
    expect(strengthAfter(withTurf(game({ crew: [] }), { status: 'war', strength: 22, start: 45 }), 10)).toBe(27);
  });

  test('they keep growing past where they started, whatever you are doing', () => {
    for (const status of ['quiet', 'paying', 'war', 'joined'] as const) {
      const grown = Array.from({ length: 30 }, (_, i) => strengthAfter(withTurf(game({ crew: [], rng: i * 7919 }), { status, strength: 100, start: 100, weekly: 225000 }), 30) - 100);
      const average = grown.reduce((a, b) => a + b) / grown.length;
      expect(Math.min(...grown)).toBeGreaterThanOrEqual(0);
      expect(average).toBeGreaterThan(3);
      expect(average).toBeLessThan(10);
    }
    expect(strengthAfter(withTurf(game({ crew: [] }), { status: 'gone', strength: 0 }), 10)).toBe(0);
  });

  test('a beaten crew that works for you buys nothing until it recovers', () => {
    const stash = { ...newGame(0, 3).stash, heroin: 500 };
    const at = (strength: number) => play(withTurf(game({ crew: [], stash, stashSpace: 1000 }), { status: 'joined', loyalty: 80, strength, start: 45 }), { type: 'travel', to: 'park' }).stash.heroin;
    expect(at(10)).toBe(500);
    expect(at(30)).toBeLessThan(500);
  });
});
