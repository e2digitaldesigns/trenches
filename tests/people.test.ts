import { describe, expect, test } from 'vitest';
import { BEEF, HOME } from '../src/game/config/home';
import { arrestChance } from '../src/game/crew/arrests';
import { beefExtra, beefRisk } from '../src/game/crew/beef';
import { deliver } from '../src/game/crew/deliveries';
import { jumpChance, pullOverChance, talkOut } from '../src/game/crew/deliveryStop';
import { grown, improve } from '../src/game/crew/growth';
import { exposure, strengthAt } from '../src/game/crew/muscle';
import { dailySales } from '../src/game/crew/posts';
import { applyMove } from '../src/game/moves';
import { emptyBag, newGame } from '../src/game/newGame';
import type { Driver, GameState, Guard, PlaceId, Runner } from '../src/game/types';
import { talent } from './people';

const runner = (id: number, more: Partial<Runner> = {}): Runner => ({ ...talent, id, name: `R${id}`, skill: 60, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0, ...more });
const driver = (more: Partial<Driver> = {}): Driver => ({ ...talent, id: 40, name: 'Dash', skill: 60, wage: 100, ...more });
const guard = (id: number, more: Partial<Guard> = {}): Guard => ({ ...talent, id, name: `G${id}`, strength: 60, wage: 100, guards: null, ...more });
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 7), stage: 'crew', day: 30, cash: 3e6, debt: 0, stashSpace: 9000, stash: { ...emptyBag(), acid: 4000 }, stashPaid: { ...emptyBag(), acid: 1000 }, ...more });
const at = (place: PlaceId, stock = 0) => ({ place, good: 'acid' as const, stock, paid: 1000 });
const seeds = Array.from({ length: 400 }, (_, i) => i * 7919);

describe('getting better', () => {
  test('stops at their potential, and never goes down', () => {
    expect([grown(60, { potential: 90, scouted: 0 }, 5), grown(88, { potential: 90, scouted: 0 }, 5), grown(95, { potential: 90, scouted: 0 }, 5)]).toEqual([65, 90, 95]);
  });

  test('is only announced every 5 points, and pay stays the same', () => {
    const s = game();
    const r = runner(1, { skill: 60 });
    const before = s.log.length;
    for (let i = 0; i < 10; i++) improve(s, r, 1);
    expect([r.skill, r.share, s.log.length - before]).toEqual([70, 0.15, 2]);
  });

  test('takes a good day on the corner', () => {
    for (const rng of seeds.slice(0, 80)) {
      const s = applyMove(game({ rng, turf: {}, crew: [runner(1, { post: at('harlem', 200) })] }), { type: 'travel', to: 'park' })!;
      const [r] = s.crew;
      if (!r?.reports.length) continue;
      const good = r.reports[0] >= r.goals[0];
      expect([r.skill, r.goodDays ?? 0]).toEqual(good ? [61, 1] : [60, 0]);
    }
  });

  test("a rival's toll doesn't turn a good day into a bad one", () => {
    const paying = game({ crew: [runner(1, { post: at('harlem', 200) })] });
    paying.turf.harlem!.status = 'paying';
    const good = seeds.slice(0, 200).map(rng => applyMove({ ...paying, rng }, { type: 'travel', to: 'park' })!.crew[0]).filter(r => r.goodDays).length;
    expect(good).toBeGreaterThan(60);
  });

  test('takes a clean day of driving', () => {
    const results = seeds.map(rng => {
      const s = game({ rng, turf: {}, crew: [runner(1, { post: at('harlem') })], drivers: [driver()] });
      const stars = s.stars;
      deliver(s);
      return { trouble: s.pending.length > 0 || s.stars > stars || s.log.some(l => /pulled|jump/.test(l.text)), skill: s.drivers[0].skill };
    });
    for (const { trouble, skill } of results) expect(skill).toBe(trouble ? 60 : 61);
    const idle = game({ drivers: [driver()] });
    deliver(idle);
    expect(idle.drivers[0].skill).toBe(60);
  });
});

describe('home', () => {
  test('sells more and brings fewer arrests', () => {
    const s = game({ turf: {} });
    const [home, away] = [runner(1, { home: 'harlem', post: at('harlem') }), runner(1, { post: at('harlem') })];
    expect(dailySales(s, home, home.post!) / dailySales(s, away, away.post!)).toBeCloseTo(HOME.sales);
    expect(arrestChance(s, home) / arrestChance(s, away)).toBeCloseTo(HOME.arrests);
  });

  test('drivers get robbed and stopped less', () => {
    const s = game({ turf: {} });
    for (const odds of [jumpChance, pullOverChance]) expect(odds(s, driver({ home: 'harlem' }), 'harlem') / odds(s, driver(), 'harlem')).toBeCloseTo(HOME.driving);
  });

  test('muscle is stronger, wherever the person they guard is, up to 100', () => {
    expect([strengthAt(guard(1, { home: 'harlem' }), 'harlem'), strengthAt(guard(1, { home: 'harlem' }), 'park'), strengthAt(guard(1, { home: 'harlem', strength: 97 }), 'harlem')]).toEqual([70, 60, 100]);
    const s = game({ crew: [runner(1, { post: at('harlem') })], muscle: [guard(2, { guards: 1, home: 'harlem' })] });
    const elsewhere = { ...s, crew: [runner(1, { post: at('park') })] };
    expect(exposure(s, 1)).toBeLessThan(exposure(elsewhere, 1));
  });
});

describe('an old beef', () => {
  const strong = (n: number) => Array.from({ length: n }, (_, i) => guard(10 + i, { strength: 100 }));
  test('fades as you get stronger, and is never certain trouble', () => {
    const extra = [0, 1, 2, 3].map(n => beefExtra(game({ muscle: strong(n) }), 'harlem'));
    expect(extra).toEqual([...extra].sort((a, b) => b - a));
    expect([extra[0], extra[3]]).toEqual([BEEF.extra[0].risk, BEEF.extra[2].risk]);
    expect(beefExtra(game(), 'bronx')).toBe(0.05); // nobody runs the Bronx but you
  });

  test('slides instead of jumping', () => {
    const s = game({ muscle: strong(1) });
    const risk = Array.from({ length: 100 }, (_, i) => { s.turf.harlem!.strength = i + 1; return beefExtra(s, 'harlem'); });
    for (let i = 1; i < risk.length; i++) expect(risk[i] - risk[i - 1]).toBeLessThan(0.03);
  });

  test('guards posted there help more than guards somewhere else', () => {
    const crew = [runner(1, { post: at('harlem') }), runner(2, { post: at('park') })];
    const posted = (who: number) => beefExtra(game({ crew, muscle: [guard(10, { strength: 100, guards: who })] }), 'harlem');
    expect(posted(1)).toBeLessThan(posted(2));
  });

  test('only matters in that borough', () => {
    const r = runner(1, { beef: 'harlem' });
    expect(beefRisk(game(), [r], 'harlem')).toBe(1.5);
    expect(beefRisk(game(), [r], 'park')).toBe(1);
  });
});

describe('traffic stops', () => {
  test('smart drivers get fewer, and calm ones talk their way out', () => {
    expect(pullOverChance(game(), driver({ smarts: 95 }), 'harlem')).toBeLessThan(pullOverChance(game(), driver({ smarts: 30 }), 'harlem') / 2);
    expect(talkOut(driver({ nerve: 95 }))).toBeGreaterThan(talkOut(driver({ nerve: 30 })) + 0.3);
  });

  test('going badly costs the load and a star', () => {
    const lost = seeds.flatMap(seed => [seed, seed + 1, seed + 2, seed + 3, seed + 4]).map(rng => {
      const s = game({ rng, turf: {}, scaredUntil: 99, crew: [runner(1, { post: at('harlem') })], drivers: [driver({ smarts: 1, nerve: 1 })] });
      deliver(s);
      return s;
    }).filter(s => s.notices.some(n => n.type === 'pulledOver'));
    expect(lost.length).toBeGreaterThan(10);
    for (const s of lost) {
      expect([s.stars, s.crew[0].post!.stock]).toEqual([1, 0]);
      expect(s.stash.acid).toBeLessThan(4000);
      expect(s.books.today.law).toBe(-(4000 - s.stash.acid) * 1000);
    }
  });

  test('a driver goes to their own borough first, then helps elsewhere', () => {
    const crew = () => [runner(1, { post: at('harlem') }), runner(2, { post: at('park', 5) }), runner(3, { post: at('coney', 9) })];
    const run = (d: Driver) => { const s = game({ turf: {}, scaredUntil: 99, perks: { noCops: 99 }, crew: crew(), drivers: [d] }); deliver(s); return s.crew.map(r => r.post!.stock === 10); };
    expect(run(driver({ skill: 20 }))).toEqual([true, true, false]);
    expect(run(driver({ skill: 20, covers: 'coney' }))).toEqual([true, false, true]);
    expect(run(driver({ skill: 100, covers: 'park' }))).toEqual([true, true, true]);
    const s = game({ drivers: [driver()] });
    expect(applyMove(s, { type: 'coverPlace', id: 40, place: 'park' })!.drivers[0].covers).toBe('park');
    expect(applyMove(s, { type: 'coverPlace', id: 40, place: 'bronx' })).toBeNull();
  });
});
