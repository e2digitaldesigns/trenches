import { describe, expect, test } from 'vitest';
import { INTEL, STREET_MONEY } from '../src/game/config/turf';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { restoreRun } from '../src/game/restoreRun';
import { startRun } from '../src/game/run';
import { backupRange, guessWeaker, strengthRange } from '../src/game/turf/guess';
import { reportInUse } from '../src/game/turf/reports';
import { canAskWhy, leastOffer, quality, seriousOffer } from '../src/game/turf/streetMoney';
import type { CrewReport, GameState, Guard, Range, Turf } from '../src/game/types';
import { talent } from './people';

const guard = (id: number): Guard => ({ ...talent, id, name: `Guard ${id}`, strength: 100, wage: 100, guards: null });
const game = (turf: Partial<Turf> = {}, more: Partial<GameState> = {}): GameState => {
  const s: GameState = { ...newGame(0, 3), stage: 'crew', day: 20, cash: 3e6, debt: 0, ...more };
  return { ...s, turf: { ...s.turf, harlem: { ...s.turf.harlem!, ...turf } } };
};
const inside = ([low, high]: Range, n: number) => n >= low && n <= high;
const play = (s: GameState, move: Move) => applyMove(s, move)!;
const nextDay = (s: GameState) => play({ ...s, pending: [], notices: [], stars: 0 }, { type: 'travel', to: s.at === 'park' ? 'bronx' : 'park' });
const ask = (amount: number, about: 'crew' | 'loss' = 'crew'): Move => ({ type: 'streetMoney', place: 'harlem', about, amount });
const said = (id: number, day: number, strength: Range): CrewReport => ({ id, from: 'street', who: 'A bartender', day, about: day, strength });

describe('what it costs', () => {
  test('is a share of what you are worth, within limits, and the same for every crew', () => {
    const at = (cash: number) => seriousOffer(game({}, { cash, bank: 0 }), 'crew');
    expect([at(50000), at(1e6), at(5e7)]).toEqual([10000, 30000, 100000]);
    expect(seriousOffer(game({}, { cash: 1e6, bank: 0 }), 'loss')).toBe(15000);
  });

  test('more money is tighter and more often right', () => {
    expect([quality(0), quality(1), quality(2), quality(9)].map(q => [q.half, q.truth])).toEqual([[15, 0.5], [12, 0.75], [7, 0.9], [7, 0.9]]);
  });

  test('comes out of your money, and nobody talks for pocket change', () => {
    const s = game();
    const after = play(s, ask(50000));
    expect([s.cash - after.cash, after.books.today.turf]).toEqual([50000, -50000]);
    expect(applyMove(s, ask(leastOffer(s, 'crew') - 1))).toBeNull();
    expect(applyMove(s, ask(NaN))).toBeNull();
    expect(applyMove(s, ask(4e6))).toBeNull();
  });
});

describe('what comes back', () => {
  test('one report the next day, and a wait before you can ask again', () => {
    const asked = play(game(), ask(90000));
    expect(applyMove(asked, ask(90000))).toBeNull();
    expect(asked.turf.harlem!.reports).toBeUndefined();
    const heard = nextDay(asked);
    const [report] = heard.turf.harlem!.reports!;
    expect([report.day, report.from, !!report.strength, !!report.income, !!report.backup]).toEqual([21, 'street', true, true, true]);
    expect(heard.notices.some(n => n.type === 'crewTalk')).toBe(true);
    expect(applyMove({ ...heard, pending: [] }, ask(90000))).toBeNull();
    expect(applyMove({ ...heard, day: 23, pending: [] }, ask(90000))).not.toBeNull();
  });

  test.each([[20, 45], [60, 45], [120, 15], [35, 70]])('is right as often as it says, and wrong by a lot (strength %i, supplier %i)', (strength, backup) => {
    for (const [size, truth] of [[STREET_MONEY.least, 0.525], [1, 0.75], [2, 0.9]]) {
      const base = game({ strength, start: strength, backup });
      const amount = Math.ceil(seriousOffer(base, 'crew') * size);
      const heard = Array.from({ length: 700 }, (_, i) => nextDay(play({ ...base, rng: i * 7919 }, ask(amount))).turf.harlem!);
      const right = (list: boolean[]) => list.filter(Boolean).length / list.length;
      // Compared with the day they were asked. They could have hired since, but only by a few.
      const same = heard.filter(t => t.strength === strength);
      expect(right(same.map(t => inside(t.reports![0].strength!, strength)))).toBeGreaterThan(truth - 0.07);
      expect(right(same.map(t => inside(t.reports![0].strength!, strength)))).toBeLessThan(truth + 0.07);
      expect(Math.abs(right(heard.map(t => inside(t.reports![0].backup!, backup))) - truth)).toBeLessThan(0.07);
      expect(Math.abs(right(heard.map(t => inside(t.reports![0].income!, t.weekly))) - truth)).toBeLessThan(0.07);
      for (const { reports: [r] = [] } of heard) expect(r.strength![1] - r.strength![0]).toBeLessThanOrEqual(30);
    }
  });
});

describe('who you believe', () => {
  const two = { reports: [said(2, 20, [70, 94]), said(1, 17, [30, 54])] };
  const trust = (id: number | null): Move => ({ type: 'trustReport', place: 'harlem', id });

  test('without a pick, it is the newest', () => {
    const s = game(two);
    expect(strengthRange(s, s.turf.harlem!)).toEqual([70, 94]);
    const picked = play(s, trust(1));
    expect(strengthRange(picked, picked.turf.harlem!)).toEqual([30, 54]);
    expect(reportInUse(play(picked, trust(null)), picked.turf.harlem!)?.id).toBe(1);
    const back = play(picked, trust(null));
    expect(strengthRange(back, back.turf.harlem!)).toEqual([70, 94]);
    expect(applyMove(s, trust(9))).toBeNull();
  });

  test('you keep going by the one you were on when somebody new talks', () => {
    const heard = nextDay(play(game(two), ask(90000)));
    expect([heard.turf.harlem!.reports!.length, reportInUse(heard, heard.turf.harlem!)?.id]).toEqual([3, 2]);
    // Once that one is no use, it's the newest again.
    const later = nextDay(play(game({ reports: [said(1, 17, [30, 54])] }, { day: 90 }), ask(90000)));
    expect(reportInUse(later, later.turf.harlem!)?.id).toBe(2);
  });

  test('the one you are on never falls off the list', () => {
    const s = game({ trusted: 1, reports: Array.from({ length: INTEL.kept }, (_, i) => said(INTEL.kept - i, 19 - i, [40, 60])) });
    const { harlem } = nextDay(play(s, ask(90000))).turf;
    expect([harlem!.reports!.length, harlem!.reports!.some(r => r.id === 1), harlem!.reports!.some(r => r.id === 2)]).toEqual([INTEL.kept, true, false]);
  });

  test('your pick holds when somebody new talks', () => {
    const heard = nextDay(play(play(game(two), trust(1)), ask(90000)));
    expect(reportInUse(heard, heard.turf.harlem!)?.id).toBe(1);
  });

  test('old ones stay on the list but stop counting', () => {
    const s = game(two, { day: 90 });
    expect(strengthRange(s, s.turf.harlem!)).toBeNull();
    expect(applyMove(s, trust(1))).toBeNull();
  });

  test('beating them makes everything before it useless', () => {
    const s = game({ ...two, trusted: 1, status: 'war', strength: 95, start: 95 }, { muscle: [guard(1), guard(2), guard(3)] });
    const won = Array.from({ length: 40 }, (_, i) => play({ ...s, rng: i * 7919 }, { type: 'hitCrew', place: 'harlem' })).find(a => a.turf.harlem!.strength < 95)!;
    const { harlem } = won.turf;
    expect([harlem!.trusted, harlem!.reports!.map(r => !!r.beaten), reportInUse(won, harlem!)?.from]).toEqual([undefined, [false, true, true], 'fight']);
    expect(applyMove(won, trust(1))).toBeNull();
  });

  test('when Rusk weakens them, everything you heard moves too', () => {
    const s = game(two);
    guessWeaker(s.turf.harlem!, 20);
    expect(s.turf.harlem!.reports!.map(r => r.strength)).toEqual([[50, 74], [10, 34]]);
  });

  test('keeps only the latest few', () => {
    const s = game({ reports: Array.from({ length: INTEL.kept }, (_, i) => said(i + 1, 19 - i, [40, 60])) });
    expect(nextDay(play(s, ask(90000))).turf.harlem!.reports).toHaveLength(INTEL.kept);
  });
});

describe('after you lose', () => {
  const loses = (turf: Partial<Turf>, guards: number) => {
    const s = game({ status: 'war', ...turf }, { muscle: Array.from({ length: guards }, (_, i) => guard(i)) });
    return Array.from({ length: 80 }, (_, i) => play({ ...s, rng: i * 7919 }, { type: 'hitCrew', place: 'harlem' })).filter(a => a.turf.harlem!.lost);
  };
  const why = (list: GameState[]) => list.map(a => nextDay(play(a, ask(seriousOffer(a, 'loss') * 2, 'loss'))).turf.harlem!.reports![0]);
  const most = (list: CrewReport[], reason: CrewReport['why']) => list.filter(r => r.why === reason).length / list.length;

  test('you can find out why, for a week, once', () => {
    const [s] = loses({ strength: 95, start: 95 }, 1);
    const { harlem } = s.turf;
    expect([canAskWhy(s, harlem!), canAskWhy({ ...s, day: 27 }, harlem!), canAskWhy({ ...s, day: 28 }, harlem!)]).toEqual([true, true, false]);
    const heard = nextDay(play(s, ask(90000, 'loss')));
    expect([heard.turf.harlem!.lost, heard.turf.harlem!.reports![0].about, heard.turf.harlem!.askAgain]).toEqual([undefined, 20, undefined]);
  });

  test('the reason fits what happened, most of the time', () => {
    expect(most(why(loses({ strength: 95, start: 95 }, 1)), 'bigger')).toBeGreaterThan(0.7);
    expect(most(why(loses({ strength: 95, start: 95, reports: [said(1, 20, [15, 30])] }, 1)), 'surprise')).toBeGreaterThan(0.7);
    expect(most(why(loses({ strength: 20, start: 95, helpOn: 19, help: 70, backup: 70 }, 1)), 'help')).toBeGreaterThan(0.7);
    expect(most(why(loses({ strength: 20, start: 20 }, 3)), 'luck')).toBeGreaterThan(0.7);
  });

  test('there is nothing to ask when you never lost', () => expect(applyMove(game(), ask(90000, 'loss'))).toBeNull());
});

test('a save from version 32 keeps what you knew', () => {
  const run = structuredClone(startRun(0, 5));
  Object.assign(run, { rules: 32 });
  Object.assign(run.state, { stage: 'crew', day: 24 });
  Object.assign(run.state.turf.harlem!, { guess: { range: [40, 64], on: 20 }, backupGuess: [30, 30], warred: true });
  const { state } = restoreRun(run)!;
  const { harlem } = state.turf;
  expect([strengthRange(state, harlem!), backupRange(harlem!)]).toEqual([[40, 66], [30, 30]]);
  expect('guess' in harlem!).toBe(false);
  expect(restoreRun({ ...run, state: structuredClone(state) })!.state.turf).toEqual(state.turf);
});
