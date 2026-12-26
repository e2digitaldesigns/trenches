import { describe, expect, test } from 'vitest';
import { CAUSES } from '../src/game/config/causes';
import { COURT } from '../src/game/config/court';
import { DIRTY, LEGAL } from '../src/game/config/legal';
import { TOPICS } from '../src/game/consigliere/topics';
import { canSettle, defender, defenseOdds } from '../src/game/court/courtCase';
import { caughtChance, fallFee, sendFee } from '../src/game/court/dirty';
import { backOutChance, favorWorth, friends, warned } from '../src/game/court/favors';
import { fineBase, fineDue, fineOff } from '../src/game/court/fine';
import { lawyerOdds } from '../src/game/crew/lawyer';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { causeAsk } from '../src/game/town/causes';
import type { Arrest, CourtCase, GameState, Lawyer, Runner } from '../src/game/types';
import { counsel, talent } from './people';

const dirty: Lawyer = { ...counsel, id: 51, name: 'Mr. Pruitt', ethics: 10, connections: 0 };
const clean: Lawyer = { ...counsel, id: 52, name: 'Ms. Tran', ethics: 95 };
const runner: Runner = { ...talent, id: 1, name: 'Izzy', skill: 60, share: 0.15, rep: 3, loyalty: 60, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0 };
const arrest: Arrest = { type: 'arrest', runner: 1, bail: 20000, seized: 0, lawyerTried: false };
const open = (more: Partial<CourtCase> = {}): CourtCase => ({ since: 20, nextStar: 99, nextTry: 99, losses: 0, calls: {}, ...more });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 7), stage: 'crew', day: 30, cash: 1e6, bank: 0, debt: 0, ...more });
const seeds = Array.from({ length: 300 }, (_, i) => i * 7919);
const play = (s: GameState, move: Move) => {
  const next = applyMove(s, move);
  if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
  return next;
};
const share = <T,>(list: T[], is: (x: T) => boolean) => list.filter(is).length / list.length;
const ride: Move = { type: 'travel', to: 'harlem' };

describe('lawyers', () => {
  test('you can keep three', () => {
    const s = game({ lawyers: [counsel, dirty], lawyerCandidate: clean });
    const full = play(s, { type: 'hireLawyer' });
    expect(full.lawyers).toHaveLength(LEGAL.max);
    expect(applyMove({ ...full, lawyerCandidate: { ...clean, id: 53 } }, { type: 'hireLawyer' })).toBeNull();
    expect(play(full, { type: 'fireLawyer', id: 51 }).lawyers.map(l => l.id)).toEqual([50, 52]);
  });

  test('clean ones do better in court, and connections lower bail', () => {
    expect(lawyerOdds(clean)).toBeCloseTo(lawyerOdds(counsel) + LEGAL.cleanBonus);
    expect(defenseOdds(clean)).toBeGreaterThan(defenseOdds(counsel));
  });

  test('you pick who takes a case, and winning makes them better', () => {
    const s = game({ crew: [runner], lawyers: [counsel, clean], pending: [arrest] });
    const won = seeds.map(rng => play({ ...s, rng }, { type: 'arrest', choice: 'lawyer', lawyer: 50 })).find(x => !x.pending.length)!;
    expect(won.lawyers.map(l => l.skill)).toEqual([60 + 2, 60]);
  });
});

describe('a dirty lawyer', () => {
  const jailed = (more: Partial<GameState> = {}) => game({ crew: [runner], lawyers: [dirty, counsel], pending: [arrest], ...more });
  const bought = seeds.map(rng => play(jailed({ rng }), { type: 'arrest', choice: 'judge', lawyer: 51 }));

  test('can always pay off the judge, for a price, and nobody else will', () => {
    for (const s of bought) expect([s.cash, s.crew.length]).toEqual([1e6 - 20000 * DIRTY.judgeBail, 1]);
    expect(applyMove(jailed(), { type: 'arrest', choice: 'judge', lawyer: 50 })).toBeNull();
  });

  test('sometimes gets caught, less with connections, and it puts a star on you', () => {
    const caught = bought.filter(s => s.pending.length);
    expect(caught.length / bought.length).toBeGreaterThan(0.09);
    expect(caught.length / bought.length).toBeLessThan(0.21);
    expect(caughtChance({ ...dirty, connections: 100 })).toBeCloseTo(DIRTY.caught / 2);
    for (const s of caught) expect([s.pending[0].type, s.stars, s.lawyers.map(l => l.id)]).toEqual(['lawyerCaught', 1, [50]]);
  });

  const down = (more: Partial<GameState> = {}) => game({ lawyers: [counsel], pending: [{ type: 'lawyerCaught', lawyer: dirty }], ...more });
  test('cut loose, flips about half the time, and that is a case against you', () => {
    const results = seeds.map(rng => play(down({ rng }), { type: 'lawyerCaught', choice: 'cutLoose' }));
    expect(share(results, s => s.courtCase !== null)).toBeCloseTo(DIRTY.flips.cutLoose, 0.9);
    for (const s of results) expect([s.pending.length, s.lawyers.length]).toEqual([0, 1]);
  });

  test('defended and freed, is back at work. Lost, he is gone', () => {
    const results = seeds.map(rng => play(down({ rng }), { type: 'lawyerCaught', choice: 'send', lawyer: 50 }));
    for (const s of results) expect(s.cash).toBe(1e6 - sendFee(counsel));
    const free = results.filter(s => s.lawyers.length === 2);
    expect(free.length / results.length).toBeCloseTo(lawyerOdds(counsel), 0.9);
    expect(free.every(s => s.courtCase === null)).toBe(true);
    const lost = results.filter(s => s.lawyers.length === 1);
    expect(share(lost, s => s.courtCase !== null)).toBeLessThan(0.4);
    expect(applyMove(down({ lawyers: [] }), { type: 'lawyerCaught', choice: 'send' })).toBeNull();
  });

  test('paid to take the fall, mostly does', () => {
    const results = seeds.map(rng => play(down({ rng }), { type: 'lawyerCaught', choice: 'fall' }));
    for (const s of results) expect(s.cash).toBe(1e6 - fallFee(dirty));
    expect(share(results, s => s.courtCase !== null)).toBeLessThan(0.22);
  });
});

describe('the case against you', () => {
  test('brings a star every five days until it is settled', () => {
    let s = game({ courtCase: open({ nextStar: 32, nextTry: 99 }) });
    const stars = [];
    for (let i = 0; i < 9; i++) {
      s = play({ ...s, pending: [], cash: 1e6, health: 100, stars: 0 }, { type: 'travel', to: i % 2 ? 'park' : 'harlem' });
      stars.push(s.log.filter(l => l.text.includes('precinct')).length);
    }
    expect(stars).toEqual([0, 1, 1, 1, 1, 1, 2, 2, 2]);
  });

  test('your lawyer wins it about as often as the odds say, and the third loss convicts you', () => {
    const tries = seeds.map(rng => play(game({ rng, lawyers: [counsel], courtCase: open({ nextTry: 31, losses: 2 }) }), ride));
    expect(share(tries, s => s.courtCase === null)).toBeCloseTo(defenseOdds(counsel), 0.9);
    for (const s of tries) expect(s.pending.some(p => p.type === 'verdict')).toBe(s.courtCase !== null);
  });

  test('a conviction has to be paid, and then it is over', () => {
    const s = game({ lawyers: [{ ...counsel, connections: 0 }], courtCase: open({ losses: 3 }), pending: [{ type: 'verdict' }] });
    expect(applyMove(s, ride)).toBeNull();
    const after = play(s, { type: 'court', action: 'settle' });
    expect([after.cash, after.courtCase, after.pending]).toEqual([1e6 - 207000, null, []]);
    expect(after.books.today.fines).toBe(-207000);
  });

  test('can be settled any time you have no lawyer, but not while one is fighting it', () => {
    expect(canSettle(game({ courtCase: open() }))).toBe(true);
    expect(canSettle(game({ courtCase: open(), lawyers: [counsel] }))).toBe(false);
    expect(canSettle(game())).toBe(false);
  });

  test('goes to whoever you put on it, or your best', () => {
    const s = game({ lawyers: [counsel, clean], courtCase: open() });
    expect(defender(s)?.id).toBe(52);
    expect(defender(play(s, { type: 'court', action: 'defend', lawyer: 50 }))?.id).toBe(50);
  });

  test('a judge can lose it, if you have somebody to ask', () => {
    const s = game({ lawyers: [dirty], courtCase: open() });
    expect(play(s, { type: 'court', action: 'judge', lawyer: 51 }).courtCase).toBeNull();
    expect(applyMove({ ...s, lawyers: [counsel] }, { type: 'court', action: 'judge', lawyer: 50 })).toBeNull();
  });

  test('the consigliere tells you to do something about it', () => {
    const think = (more: Partial<GameState>) => TOPICS.find(t => t.id === 'case')!.think(game({ courtCase: open(), ...more }));
    expect(think({})!.good.text).toContain('lawyer');
    expect(think({ lawyers: [counsel] })).toBeNull();
    expect(think({ lawyers: [{ ...counsel, skill: 20 }, clean], courtCase: open({ lawyer: 50 }) })!.good.move).toEqual({ type: 'court', action: 'defend', lawyer: 52 });
  });
});

describe('the fine', () => {
  test('takes a smaller share the richer you are, but never less than 12.5%', () => {
    expect([1e5, 1e6, 1e7, 1e8, 5e8, 5e9].map(fineBase)).toEqual([25000, 207000, 1720000, 14200000, 62500000, 625000000]);
    expect(fineBase(0)).toBe(0);
  });

  const backed = { mayor: 1, harlemCouncil: 1, midtownCouncil: 1, bronxAlderman: 1 };
  const fresh = { on: 29, met: true };
  const owing = (more: Partial<GameState> = {}, favors: GameState['town']['favors'] = { mayor: fresh }): GameState => {
    const s = game({ courtCase: open(), ...more });
    return { ...s, town: { ...s.town, backed, favors } };
  };
  const mayor = CAUSES.find(c => c.key === 'mayor')!;

  test('comes down with favors and connections, to a quarter at most', () => {
    const s = owing();
    expect(friends(s)[0].key).toBe('mayor');
    s.courtCase!.calls = { mayor: 0.35, harlemCouncil: 0.2, midtownCouncil: 0.2, bronxAlderman: 0.1 };
    expect([fineOff(s), fineDue(s)]).toEqual([COURT.mostOff, 51800]);
    expect(fineOff(game({ courtCase: open(), lawyers: [{ ...counsel, connections: 100 }] }))).toBeCloseTo(0.2);
  });

  test('politicians can go back on it, and each takes one call', () => {
    const calls = seeds.map(rng => play(owing({ rng }), { type: 'court', action: 'call', key: 'mayor' }));
    const helped = calls.filter(s => s.courtCase!.calls.mayor);
    expect(helped.length / calls.length).toBeCloseTo(0.9, 0.9);
    for (const s of helped) expect([fineOff(s), s.town.favors!.mayor!.used]).toEqual([0.35, true]);
    const burned = calls.find(s => !s.courtCase!.calls.mayor)!;
    expect([fineOff(burned), burned.town.favors!.mayor!.owes]).toEqual([0, true]);
    expect(applyMove(burned, { type: 'court', action: 'call', key: 'mayor' })).toBeNull();
    expect(applyMove(owing(), { type: 'court', action: 'call', key: 'coneyCouncil' })).toBeNull(); // never gave him a dime
  });

  test('how likely they are to back out depends on what you did for them', () => {
    const odds = (favor: NonNullable<GameState['town']['favors']>['mayor'], stars = 0) => backOutChance(owing({ stars }, { mayor: favor }), mayor);
    expect([odds(fresh), odds({ on: 29, met: false }), odds({ on: -5, met: true }), odds({ ...fresh, used: true })]).toEqual([0.1, 0.3, 0.3, 0.5]);
    expect(odds(fresh, 4)).toBeCloseTo(0.25);
    expect(odds({ ...fresh, owes: true })).toBe(0.05);
    expect(odds(undefined)).toBe(0.3); // gave before anybody kept track
  });

  test('a used favor is worth half until you donate again', () => {
    const used = owing({ at: 'midtown' }, { mayor: { ...fresh, used: true } });
    expect(favorWorth(used, mayor)).toBe(0.175);
    const again = play(used, { type: 'give', cause: 'mayor', amount: causeAsk(used, 'mayor') });
    expect([favorWorth(again, mayor), again.town.favors!.mayor]).toEqual([0.35, { on: 30, met: true, used: false }]);
    expect(play(used, { type: 'give', cause: 'mayor', amount: 50 }).town.favors!.mayor!.met).toBe(false);
  });

  test('only a good consigliere warns you about somebody shaky', () => {
    const shaky = { mayor: { ...fresh, used: true } };
    const adviser = (skill: number) => ({ id: 9, name: 'Mr. Osei', connections: 0, skill });
    expect([warned(owing({ consigliere: adviser(80) }, shaky), mayor), warned(owing({ consigliere: adviser(40) }, shaky), mayor), warned(owing({ consigliere: adviser(80) }), mayor)]).toEqual([true, false, false]);
  });
});
