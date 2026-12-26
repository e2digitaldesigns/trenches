import { newStanding } from '../src/game/respect';
import { describe, expect, test } from 'vitest';
import { CREW } from '../src/game/config/crew';
import { workDay } from '../src/game/crew/workDay';
import { jumpChance } from '../src/game/crew/deliveryStop';
import { checkArrest, fixPrice } from '../src/game/crew/arrests';
import { lawyerOdds } from '../src/game/crew/lawyer';
import { dailyGoal, dailySales } from '../src/game/crew/posts';
import { restoreRun } from '../src/game/restoreRun';
import { shareFor } from '../src/game/crew/candidates';
import { whyNotReady } from '../src/game/crew/promotion';
import { TOPICS } from '../src/game/consigliere/topics';
import { deliver } from '../src/game/crew/deliveries';
import { applyMove, type Move } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import { worth } from '../src/game/selectors';
import type { Arrest, Driver, GameState, Guard, PlaceId, Runner } from '../src/game/types';
import { counsel, talent } from './people';

const runner = (id: number, more: Partial<Runner> = {}): Runner => ({
  ...talent, id, name: `Runner ${id}`, skill: 60, smarts: 100, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0, ...more,
});
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 7), stage: 'crew', day: 30, cash: 3e6, debt: 0, crew: [runner(1), runner(2)], turf: {}, rusk: { ...newGame(0, 7).rusk, met: true }, ...more });
const posted = { place: 'midtown', good: 'acid', stock: 100, paid: 1000 } as const;

function play(s: GameState, ...moves: Move[]): GameState {
  return moves.reduce((state, move) => {
    const next = applyMove(state, move);
    if (!next) throw new Error(`Not allowed: ${JSON.stringify(move)}`);
    return next;
  }, s);
}

describe('hiring', () => {
  test('is closed until the crew stage opens', () => {
    const s = game({ stage: 'street', candidates: [runner(5)] });
    expect(applyMove(s, { type: 'hire', id: 5 })).toBeNull();
  });

  test('stops when there is no room', () => {
    const s = game({ crew: [runner(1), runner(2), runner(3)], candidates: [runner(5)] });
    expect(applyMove(s, { type: 'hire', id: 5 })).toBeNull();
    expect(play(s, { type: 'buyRoom' }, { type: 'hire', id: 5 }).crew).toHaveLength(4);
  });
});

describe('corners', () => {
  test('hold one runner each', () => {
    const s = play(game(), { type: 'assign', id: 1, place: 'midtown', good: 'acid' });
    expect(applyMove(s, { type: 'assign', id: 2, place: 'midtown', good: 'acid' })).toBeNull();
  });

  test('never create or lose anything when runners come and go', () => {
    const start = game({ stashSpace: 200, crew: [runner(1, { post: { ...posted } }), runner(2)] });
    for (const move of [{ type: 'recall', id: 1 }, { type: 'fire', id: 1 }, { type: 'assign', id: 1, place: 'park', good: 'weed' }] as Move[]) {
      const after = play(start, move);
      expect([after.stash.acid, after.stashPaid.acid, worth(after)]).toEqual([100, 1000, worth(start)]);
    }
    // What the stash can't hold is sold off for what it cost.
    expect(worth(play({ ...start, stashSpace: 40 }, { type: 'recall', id: 1 }))).toBe(worth(start));
  });

  test('moving corners keeps their product', () => {
    const s = play(game({ crew: [runner(1, { post: { ...posted } })] }), { type: 'assign', id: 1, place: 'park', good: 'acid' });
    expect(s.crew[0].post).toMatchObject({ place: 'park', stock: 100 });
  });

  test('you can hand product over in person, but only on their corner', () => {
    const s = game({ at: 'midtown', bag: { ...emptyBag(), acid: 30 }, paid: { ...emptyBag(), acid: 2000 }, crew: [runner(1, { post: { place: 'midtown', good: 'acid', stock: 5, paid: 1000 } })] });
    const after = play(s, { type: 'handOff', id: 1, qty: 30 });
    expect([after.bag.acid, after.crew[0].post]).toEqual([25, { place: 'midtown', good: 'acid', stock: 10, paid: 1500 }]);
    expect(applyMove({ ...s, at: 'park' }, { type: 'handOff', id: 1, qty: 30 })).toBeNull();
  });
});

describe('getting paid', () => {
  test('runners keep their percentage and you get the rest', () => {
    const s = game({ crew: [runner(1, { share: 0.2, post: { ...posted } })], bank: 0 });
    const after = Array.from({ length: 30 }, (_, i) => play({ ...s, rng: i * 7919 }, { type: 'travel', to: 'harlem' })).find(a => a.report.crew > 0 && !a.pending.length)!;
    const { crew, commission } = after.books.days[0];
    const sold = after.record.sold.acid;
    expect(crew).toBe(sold * 2700 - sold * 1000);
    expect(commission).toBe(-Math.round(sold * 2700 * 0.2));
    expect(after.report.crew).toBe(sold * 2700 + commission!);
  });

  test('better people sell more and cost a bigger percentage', () => {
    const [weak, strong] = [20, 100].map(skill => runner(1, { skill, share: shareFor(skill) }));
    expect([weak.share, strong.share]).toEqual([0.1, 0.2]);
    expect(dailyGoal(game(), strong, posted)).toBeGreaterThan(dailyGoal(game(), weak, posted));
    expect(play(game(), { type: 'raise', id: 1 }).crew[0].share).toBeCloseTo(0.17);
  });

  test('a bad reputation sells less', () => {
    expect(dailySales(game(), runner(1, { rep: 0 }), posted)).toBeLessThan(dailySales(game(), runner(1), posted));
  });
});

describe('deliveries', () => {
  const driver: Driver = { ...talent, id: 40, name: 'Dash', skill: 20, wage: 100 };
  const waiting = (place: PlaceId, id = 1) => runner(id, { post: { place, good: 'acid', stock: 0, paid: 0 } });
  const stocked = (more: Partial<GameState>, seed = 1) => {
    const s = game({ stashSpace: 4000, stash: { ...emptyBag(), acid: 2000 }, stashPaid: { ...emptyBag(), acid: 1000 }, rng: seed, ...more });
    deliver(s);
    return s;
  };

  test('need a driver, except in the Bronx', () => {
    expect(stocked({ crew: [waiting('harlem')] }).crew[0].post?.stock).toBe(0);
    const home = stocked({ crew: [waiting('bronx')] });
    expect(home.crew[0].post).toMatchObject({ stock: CREW.carry, paid: 1000 });
    expect(home.stash.acid).toBe(2000 - home.crew[0].post!.stock);
  });

  test('a driver can only reach so many runners', () => {
    const crew = () => [waiting('harlem', 1), waiting('park', 2), waiting('coney', 3), waiting('brooklyn', 4), waiting('midtown', 5)];
    const full = (s: GameState) => s.crew.filter(r => r.post!.stock > 0).length;
    expect(full(stocked({ crew: crew(), drivers: [driver], scaredUntil: 99, perks: { noCops: 99 } }))).toBe(2);
    expect(full(stocked({ crew: crew(), drivers: [{ ...driver, skill: 100 }], scaredUntil: 99, perks: { noCops: 99 } }))).toBe(4);
  });

  test('nobody ever ends the day with more than 10 on them, but they still sell all day', () => {
    let sold = 0;
    for (let seed = 0; seed < 200; seed++) {
      const s = game({ stashSpace: 4000, stash: { ...emptyBag(), acid: 2000 }, stashPaid: { ...emptyBag(), acid: 1000 }, rng: seed * 7919, crew: [waiting('harlem'), waiting('bronx', 2)], drivers: [{ ...driver, skill: 100 }] });
      workDay(s);
      for (const r of s.crew) expect(r.post?.stock ?? 0).toBeLessThanOrEqual(CREW.carry);
      sold += s.record.sold.acid;
    }
    expect(sold / 200).toBeGreaterThan(CREW.carry * 4);
  });

  test('without a driver, they only sell what they have on them', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = game({ stashSpace: 4000, stash: { ...emptyBag(), acid: 2000 }, rng: seed * 7919, crew: [runner(1, { post: { place: 'harlem', good: 'acid', stock: 10, paid: 1000 } })] });
      workDay(s);
      expect([s.record.sold.acid <= 10, s.stash.acid >= 2000]).toEqual([true, true]);
    }
  });

  test('more trips mean more trouble, and a robber only gets one load', () => {
    const troubled = (selling: number) => Array.from({ length: 1500 }, (_, i) => {
      const s = game({ stashSpace: 4000, stash: { ...emptyBag(), acid: 2000 }, stashPaid: { ...emptyBag(), acid: 1000 }, rng: i * 7919, perks: { noCops: 99 }, crew: [waiting('harlem')], drivers: [driver] });
      deliver(s, undefined, new Map([[1, selling]]));
      return s.pending.filter(p => p.type === 'robbery');
    }).filter(p => p.length);
    const [few, many] = [troubled(0), troubled(90)];
    expect(jumpChance(game(), driver, 'harlem')).toBeLessThan(0.05);
    expect(many.length).toBeGreaterThan(few.length * 4);
    for (const [robbery] of many) expect(robbery.type === 'robbery' && robbery.units).toBe(CREW.carry);
  });

  test('cars get robbed, and guards stop most of it', () => {
    const robbed = (muscle: Guard[]) => Array.from({ length: 2000 }, (_, i) => stocked({ crew: [waiting('harlem')], drivers: [driver], muscle, respect: 0, standing: newStanding(0) }, i * 7919))
      .filter(s => s.pending.some(p => p.type === 'robbery' && p.victim === driver.id && p.to === 1)).length;
    const alone = robbed([]);
    expect(alone).toBeGreaterThan(5);
    expect(robbed([{ ...talent, id: 60, name: 'Tank', strength: 100, wage: 1, guards: driver.id }])).toBeLessThan(alone * 0.3);
  });

  test('drivers are hired and let go like anyone else', () => {
    const s = play(game({ driverCandidates: [driver], muscle: [{ ...talent, id: 60, name: 'Tank', strength: 100, wage: 1, guards: null }] }), { type: 'hireDriver', id: 40 }, { type: 'guard', id: 60, who: 40 });
    expect(s.muscle[0].guards).toBe(40);
    const after = play(s, { type: 'fireDriver', id: 40 });
    expect([after.drivers, after.muscle[0].guards]).toEqual([[], null]);
  });
});

describe('checking the books', () => {
  test('finds a thief, and making an example gets it all back', () => {
    const s = game({ crew: [runner(1, { skimmed: 9000, loyalty: 10 }), runner(2, { loyalty: 50 })] });
    const caught = play(s, { type: 'checkBooks', id: 1 });
    expect(caught.day).toBe(s.day + 1);
    expect(caught.pending[0]).toEqual({ type: 'theft', runner: 1, amount: 9000 });
    const after = play(caught, { type: 'theft', choice: 'example' });
    expect(after.cash).toBe(caught.cash + 9000);
    expect(after.crew.map(r => r.id)).toEqual([2]);
    expect(after.record.examples).toBe(1);
  });

  test('roughing a thief up gets rid of them and scares everyone for longer, but costs two stars', () => {
    const s = game({ stars: 1, stashSpace: 200, pending: [{ type: 'theft', runner: 1, amount: 9000 }], crew: [runner(1, { skimmed: 9000, post: { ...posted } }), runner(2)] });
    const after = play(s, { type: 'theft', choice: 'roughUp' });
    expect([after.cash - s.cash, after.stars, after.scaredUntil, after.crew.map(r => r.id), after.stash.acid]).toEqual([9000, 3, s.day + 14, [2], 100]);
    // A smaller scare never shortens a bigger one.
    expect(play({ ...after, pending: [{ type: 'theft', runner: 2, amount: 10 }] }, { type: 'theft', choice: 'example' }).scaredUntil).toBe(s.day + 14);
  });

  test('insults an honest runner', () => {
    const after = play(game({ crew: [runner(1, { loyalty: 80 })] }), { type: 'checkBooks', id: 1 });
    expect(after.pending.some(p => p.type === 'theft')).toBe(false);
    expect(after.crew[0].loyalty).toBe(80 + CREW.loyalty.insulted);
  });
});

describe('arrests', () => {
  const jailed = () => game({ crew: [runner(1, { loyalty: 40, post: { ...posted } })], pending: [{ type: 'arrest', runner: 1, bail: 20000, seized: 135000, units: 50, cost: 1000, lawyerTried: false }] });

  test('bail keeps the runner', () => {
    const s = jailed();
    const after = play(s, { type: 'arrest', choice: 'bail' });
    expect(after.cash).toBe(s.cash - 20000);
    expect(after.crew[0].loyalty).toBe(40 + CREW.loyalty.bail);
  });

  test('leaving them returns what they had left', () => {
    const s = jailed();
    const after = play(s, { type: 'arrest', choice: 'leave' });
    expect(after.crew).toHaveLength(0);
    expect(worth(after)).toBe(worth(s));
    expect(after.record.abandoned).toBe(1);
  });
});

describe('making an arrest go away', () => {
  const lawyer = { ...counsel, skill: 100 };
  const jailed = (more: Partial<GameState> = {}) => game({
    crew: [runner(1, { loyalty: 40, post: { ...posted, stock: 5 } })], lawyers: [lawyer], stars: 2,
    pending: [{ type: 'arrest', runner: 1, bail: 20000, seized: 13500, units: 5, cost: 1000, lawyerTried: false }], ...more,
  });
  const tries = Array.from({ length: 80 }, (_, seed) => play(jailed({ rng: seed * 7919 }), { type: 'arrest', choice: 'lawyer' }));

  test('a lawyer wins about as often as the odds say, and gets the product back, minus a 10% cut', () => {
    const won = tries.filter(s => !s.pending.length);
    expect(won.length / tries.length).toBeCloseTo(lawyerOdds(lawyer), 0);
    for (const s of won) expect(s.crew[0].post?.stock).toBe(10);
  });

  test('a lawyer who loses leaves you to choose, and only gets one try', () => {
    const lost = tries.find(s => s.pending.length)!;
    expect(lost.crew[0].post?.stock).toBe(5);
    expect(applyMove(lost, { type: 'arrest', choice: 'lawyer' })).toBeNull();
    expect(play(lost, { type: 'arrest', choice: 'bail' }).pending).toHaveLength(0);
  });

  test('the dirty cop always delivers, takes a star off, and charges more each time', () => {
    const s = jailed();
    const [arrest] = s.pending as Arrest[];
    const after = play(s, { type: 'arrest', choice: 'dirtyCop' });
    expect(after.cash).toBe(s.cash - fixPrice(s, arrest));
    expect([after.stars, after.crew[0].post?.stock, after.record.dirtyFavors]).toEqual([1, 10, 1]);
    expect(fixPrice(after, arrest)).toBeGreaterThan(fixPrice(s, arrest));
  });
});

describe('the lieutenant', () => {
  test('has to earn it', () => {
    // Time served doesn't count. Good days do.
    expect(applyMove(game({ day: 300, crew: [runner(1, { goodDays: 9 })] }), { type: 'promote', id: 1 })).toBeNull();
    const s = play(game({ crew: [runner(1, { goodDays: 10 }), runner(2, { goodDays: 10 })] }), { type: 'assign', id: 1, place: 'midtown', good: 'acid' }, { type: 'promote', id: 1 });
    expect(s.lieutenant).toBe(1);
    expect(s.crew[0].post).toBeNull();
    expect(applyMove(s, { type: 'promote', id: 2 })).toBeNull();
    expect(applyMove(s, { type: 'assign', id: 1, place: 'midtown', good: 'acid' })).toBeNull();
  });
});

describe('who is ready to be lieutenant', () => {
  const ready = { goodDays: 10, nerve: 70, loyalty: 80 };
  test('takes loyalty, nerve, clean books and no recent arrest', () => {
    const s = game();
    expect(whyNotReady(s, runner(1, ready))).toBeNull();
    expect(whyNotReady(s, runner(1, { ...ready, lastArrest: 10 }))).toBeNull();
    for (const flaw of [{ loyalty: 59 }, { nerve: 49 }, { skimmed: 5 }, { lastArrest: 25 }]) expect(whyNotReady(s, runner(1, { ...ready, ...flaw }))).not.toBeNull();
  });

  test('a consigliere names the right one, or on a bad day the wrong one', () => {
    const think = (crew: Runner[]) => TOPICS.find(t => t.id === 'lieutenant')!.think(game({ crew }));
    expect(think([runner(1, { goodDays: 3 })])).toBeNull();
    const both = think([runner(1, ready), runner(2, { ...ready, nerve: 30 })])!;
    expect([both.good.move, both.bad.move]).toEqual([{ type: 'promote', id: 1 }, { type: 'promote', id: 2 }]);
    const none = think([runner(2, { ...ready, nerve: 30 })])!;
    expect([none.good.move, none.bad.move]).toEqual([undefined, { type: 'promote', id: 2 }]);
  });

  test('getting arrested is remembered', () => {
    const s = game({ crew: [runner(1, { post: { ...posted } })] });
    checkArrest(s, s.crew[0], true);
    expect(s.crew[0].lastArrest).toBe(30);
  });
});

test('missing payroll loses everyone on a daily wage, but not the runners', () => {
  const after = play(game({ cash: 100, drivers: [{ ...talent, id: 40, name: 'Dash', skill: 20, wage: 5000 }] }), { type: 'travel', to: 'harlem' });
  expect([after.drivers.length, after.crew.length]).toEqual([0, 2]);
});

test('older saves get their money back and two drivers to choose from', () => {
  const s = game() as unknown as Record<string, unknown>;
  const old = { ...s, crew: [{ id: 1, name: 'Izzy', skill: 4, heat: 2, wage: 4000, loyalty: 70, hiredOn: 5, reports: [5], goals: [6], skimmed: 0, post: { place: 'coney', good: 'coke', budget: 250000, given: 300000 } }], candidates: [] };
  for (const key of ['drivers', 'driverCandidates', 'scaredUntil', 'ratedTo']) delete (old as Record<string, unknown>)[key];
  const { state } = restoreRun({ rules: 10, seed: 7, days: 0, moves: [], state: old })!;
  expect(state.cash).toBe(3e6 + 250000);
  expect(state.crew[0]).toMatchObject({ id: 1, name: 'Izzy', skill: 80, smarts: 80, loyalty: 70, hiredOn: 5, skimmed: 0, share: 0.175, rep: 3, reports: [], goals: [], post: { place: 'coney', good: 'coke', stock: 0, paid: 0 } });
  expect([state.driverCandidates.length, state.notices]).toEqual([2, [{ type: 'newCrewRules' }]]);
  expect(restoreRun({ rules: 11, seed: 7, days: 0, moves: [], state })!.state.notices).toEqual([]);
});
