import { describe, expect, test } from 'vitest';
import { CREW } from '../src/game/config/crew';
import { fixPrice } from '../src/game/crew/arrests';
import { lawyerOdds } from '../src/game/crew/lawyer';
import { bagSize, dailyGoal, dailySales } from '../src/game/crew/posts';
import { restoreRun } from '../src/game/restoreRun';
import { shareFor } from '../src/game/crew/candidates';
import { deliver } from '../src/game/crew/deliveries';
import { applyMove, type Move } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import { worth } from '../src/game/selectors';
import type { Arrest, Driver, GameState, Guard, PlaceId, Runner } from '../src/game/types';

const runner = (id: number, more: Partial<Runner> = {}): Runner => ({
  id, name: `Runner ${id}`, skill: 3, heat: 1, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0, ...more,
});
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 7), stage: 'crew', day: 30, cash: 3e6, debt: 0, crew: [runner(1), runner(2)], ...more });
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
    const s = game({ at: 'midtown', bag: { ...emptyBag(), acid: 30 }, paid: { ...emptyBag(), acid: 2000 }, crew: [runner(1, { post: { place: 'midtown', good: 'acid', stock: 10, paid: 1000 } })] });
    const after = play(s, { type: 'handOff', id: 1, qty: 30 });
    expect([after.bag.acid, after.crew[0].post]).toEqual([0, { place: 'midtown', good: 'acid', stock: 40, paid: 1750 }]);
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
    const [weak, strong] = [1, 5].map(skill => runner(1, { skill, share: shareFor(skill) }));
    expect([weak.share, strong.share]).toEqual([0.1, 0.2]);
    expect(dailyGoal(game(), strong, posted)).toBeGreaterThan(dailyGoal(game(), weak, posted));
    expect(play(game(), { type: 'raise', id: 1 }).crew[0].share).toBeCloseTo(0.17);
  });

  test('a bad reputation sells less', () => {
    expect(dailySales(game(), runner(1, { rep: 0 }), posted)).toBeLessThan(dailySales(game(), runner(1), posted));
  });
});

describe('deliveries', () => {
  const driver: Driver = { id: 40, name: 'Dash', skill: 1, wage: 100 };
  const waiting = (place: PlaceId, id = 1) => runner(id, { post: { place, good: 'acid', stock: 0, paid: 0 } });
  const stocked = (more: Partial<GameState>, seed = 1) => {
    const s = game({ stashSpace: 4000, stash: { ...emptyBag(), acid: 2000 }, stashPaid: { ...emptyBag(), acid: 1000 }, rng: seed, ...more });
    deliver(s);
    return s;
  };

  test('need a driver, except in the Bronx', () => {
    expect(stocked({ crew: [waiting('harlem')] }).crew[0].post?.stock).toBe(0);
    const home = stocked({ crew: [waiting('bronx')] });
    expect(home.crew[0].post).toMatchObject({ stock: bagSize(home, home.crew[0], home.crew[0].post!), paid: 1000 });
    expect(home.stash.acid).toBe(2000 - home.crew[0].post!.stock);
  });

  test('a driver can only reach so many runners', () => {
    const crew = () => [waiting('harlem', 1), waiting('park', 2), waiting('coney', 3)];
    const full = (s: GameState) => s.crew.filter(r => r.post!.stock > 0).length;
    expect(full(stocked({ crew: crew(), drivers: [driver], scaredUntil: 99 }))).toBe(1);
    expect(full(stocked({ crew: crew(), drivers: [{ ...driver, skill: 5 }], scaredUntil: 99 }))).toBe(3);
  });

  test('cars get robbed, and guards stop most of it', () => {
    const robbed = (muscle: Guard[]) => Array.from({ length: 600 }, (_, i) => stocked({ crew: [waiting('harlem')], drivers: [driver], muscle, respect: 0 }, i * 7919))
      .filter(s => s.pending.some(p => p.type === 'robbery' && p.victim === driver.id && p.to === 1)).length;
    const alone = robbed([]);
    expect(alone).toBeGreaterThan(30);
    expect(robbed([{ id: 60, name: 'Tank', strength: 5, wage: 1, guards: driver.id }])).toBeLessThan(alone * 0.3);
  });

  test('drivers are hired and let go like anyone else', () => {
    const s = play(game({ driverCandidates: [driver], muscle: [{ id: 60, name: 'Tank', strength: 5, wage: 1, guards: null }] }), { type: 'hireDriver', id: 40 }, { type: 'guard', id: 60, who: 40 });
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

  test('roughing a thief up scares everyone for longer, but costs two stars and some working days', () => {
    const s = game({ stars: 1, pending: [{ type: 'theft', runner: 1, amount: 9000 }], crew: [runner(1, { skimmed: 9000, loyalty: 50, post: { place: 'bronx', good: 'acid', stock: 100, paid: 1000 } }), runner(2, { loyalty: 0 })] });
    let after = play(s, { type: 'theft', choice: 'roughUp' });
    expect([after.cash - s.cash, after.stars, after.scaredUntil, after.crew.length, after.crew[0].loyalty]).toEqual([9000, 3, s.day + 14, 2, 35]);
    for (let day = 1; day <= 4; day++) {
      const before = after.crew[0].post!.stock;
      after = { ...play({ ...after, pending: [], stars: 0, health: 100 }, { type: 'travel', to: day % 2 ? 'harlem' : 'midtown' }) };
      expect(after.crew[0].post!.stock < before).toBe(day === 4);
    }
    // A smaller scare never shortens a bigger one.
    expect(play({ ...after, pending: [{ type: 'theft', runner: 1, amount: 10 }] }, { type: 'theft', choice: 'example' }).scaredUntil).toBe(s.day + 14);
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
  const lawyer = { id: 50, name: 'Ms. Calloway', skill: 5, wage: 100 };
  const jailed = (more: Partial<GameState> = {}) => game({
    crew: [runner(1, { loyalty: 40, post: { ...posted } })], lawyer, stars: 2,
    pending: [{ type: 'arrest', runner: 1, bail: 20000, seized: 135000, units: 50, cost: 1000, lawyerTried: false }], ...more,
  });
  const tries = Array.from({ length: 80 }, (_, seed) => play(jailed({ rng: seed * 7919 }), { type: 'arrest', choice: 'lawyer' }));

  test('a lawyer wins about as often as the odds say, and gets the product back, minus a 10% cut', () => {
    const won = tries.filter(s => !s.pending.length);
    expect(won.length / tries.length).toBeCloseTo(lawyerOdds(lawyer), 0);
    for (const s of won) expect(s.crew[0].post?.stock).toBe(145);
  });

  test('a lawyer who loses leaves you to choose, and only gets one try', () => {
    const lost = tries.find(s => s.pending.length)!;
    expect(lost.crew[0].post?.stock).toBe(100);
    expect(applyMove(lost, { type: 'arrest', choice: 'lawyer' })).toBeNull();
    expect(play(lost, { type: 'arrest', choice: 'bail' }).pending).toHaveLength(0);
  });

  test('the dirty cop always delivers, takes a star off, and charges more each time', () => {
    const s = jailed();
    const [arrest] = s.pending as Arrest[];
    const after = play(s, { type: 'arrest', choice: 'dirtyCop' });
    expect(after.cash).toBe(s.cash - fixPrice(s, arrest));
    expect([after.stars, after.crew[0].post?.stock, after.record.dirtyFavors]).toEqual([1, 150, 1]);
    expect(fixPrice(after, arrest)).toBeGreaterThan(fixPrice(s, arrest));
  });
});

describe('the lieutenant', () => {
  test('has to earn it', () => {
    expect(applyMove(game({ day: CREW.lieutenantAfter }), { type: 'promote', id: 1 })).toBeNull();
    const s = play(game(), { type: 'assign', id: 1, place: 'midtown', good: 'acid' }, { type: 'promote', id: 1 });
    expect(s.lieutenant).toBe(1);
    expect(s.crew[0].post).toBeNull();
    expect(applyMove(s, { type: 'promote', id: 2 })).toBeNull();
    expect(applyMove(s, { type: 'assign', id: 1, place: 'midtown', good: 'acid' })).toBeNull();
  });
});

test('missing payroll loses everyone on a daily wage, but not the runners', () => {
  const after = play(game({ cash: 100, drivers: [{ id: 40, name: 'Dash', skill: 1, wage: 5000 }] }), { type: 'travel', to: 'harlem' });
  expect([after.drivers.length, after.crew.length]).toEqual([0, 2]);
});

test('older saves get their money back and two drivers to choose from', () => {
  const s = game() as unknown as Record<string, unknown>;
  const old = { ...s, crew: [{ id: 1, name: 'Izzy', skill: 4, heat: 2, wage: 4000, loyalty: 70, hiredOn: 5, reports: [5], goals: [6], skimmed: 0, post: { place: 'coney', good: 'coke', budget: 250000, given: 300000 } }], candidates: [] };
  for (const key of ['drivers', 'driverCandidates', 'scaredUntil']) delete (old as Record<string, unknown>)[key];
  const { state } = restoreRun({ rules: 10, seed: 7, days: 0, moves: [], state: old })!;
  expect(state.cash).toBe(3e6 + 250000);
  expect(state.crew[0]).toEqual({ id: 1, name: 'Izzy', skill: 4, heat: 2, loyalty: 70, hiredOn: 5, skimmed: 0, share: 0.175, rep: 3, reports: [], goals: [], post: { place: 'coney', good: 'coke', stock: 0, paid: 0 } });
  expect([state.driverCandidates.length, state.notices]).toEqual([2, [{ type: 'newCrewRules' }]]);
  expect(restoreRun({ rules: 11, seed: 7, days: 0, moves: [], state })!.state.notices).toEqual([]);
});
