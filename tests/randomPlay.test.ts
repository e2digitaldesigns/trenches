import { expect, test } from 'vitest';
import { LOTS } from '../src/game/config/estate';
import { COMPANIES } from '../src/game/config/wall';
import { CAUSES } from '../src/game/config/causes';
import { GOODS } from '../src/game/config/goods';
import { PLACES } from '../src/game/config/places';
import { net } from '../src/game/ledger';
import { everyone } from '../src/game/crew/connections';
import type { Move } from '../src/game/moves';
import { between, chance, pick } from '../src/game/rng';
import { crewStock } from '../src/game/selectors';
import { bodegaValue } from '../src/game/town/bodegas';
import type { GameState } from '../src/game/types';
import { playMove, replay, startRun } from '../src/game/run';
import { counsel, talent } from './people';

/** Everything you have, with product counted at what it cost. */
const equity = (s: GameState) => s.cash + s.bank - s.debt + crewStock(s) + bodegaValue(s) + GOODS.reduce((sum, g) => sum + s.bag[g.id] * s.paid[g.id] + s.stash[g.id] * s.stashPaid[g.id], 0)
  + COMPANIES.reduce((sum, { id }) => sum + s.wall.stocks[id].shares * s.wall.stocks[id].paid, 0);

const randomMove = (dice: { rng: number }, crewIds: number[], s: GameState): Move => {
  // Now and then, buy something for a runner and take it to them.
  const runner = pick(dice, s.crew);
  if (runner && chance(dice, 0.03)) return { type: 'promote', id: runner.id };
  // Catching a thief takes checking the right books, which almost never happens by luck.
  if (runner?.skimmed && chance(dice, 0.1)) return { type: 'checkBooks', id: runner.id };
  if (runner?.post && chance(dice, 0.15)) {
    if (s.at === runner.post.place && s.bag[runner.post.good]) return { type: 'handOff', id: runner.id, qty: 20 };
    return s.bag[runner.post.good] ? { type: 'travel', to: runner.post.place } : { type: 'buy', good: runner.post.good, qty: 10 };
  }
  const good = pick(dice, GOODS).id;
  const place = pick(dice, PLACES).id;
  const id = pick(dice, crewIds);
  const stock = pick(dice, COMPANIES).id;
  return pick<Move>(dice, [
    { type: 'travel', to: place }, { type: 'travel', to: place }, { type: 'buy', good, qty: 50 }, { type: 'sell', good, qty: 50 },
    { type: 'hire', id }, { type: 'fire', id }, { type: 'raise', id }, { type: 'recall', id }, { type: 'checkBooks', id }, { type: 'promote', id }, { type: 'buyRoom' }, { type: 'hireLawyer' }, ...(chance(dice, 0.2) ? [{ type: 'fireLawyer' as const, id: pick(dice, s.lawyers)?.id ?? 0 }] : []), { type: 'hireConsigliere' }, { type: 'sendConsigliere', who: chance(dice, 0.5) ? place : good, ask: pick(dice, ['peace', 'cut', 'split', 'join', 'price', 'time', 'chance']) }, { type: 'sendConsigliere', who: place, ask: pick(dice, ['peace', 'cut', 'join']) }, { type: 'takeTip', index: between(dice, 0, 4) }, { type: 'takeTip', index: 0 }, ...(chance(dice, 0.1) ? [{ type: 'fireConsigliere' as const }] : []), { type: 'buyStashSpace' },
    { type: 'endDay' }, { type: 'endDay' }, { type: 'buyLot', lot: pick(dice, LOTS).id }, { type: 'buyLot', lot: pick(dice, LOTS).id }, { type: 'sellLot', lot: pick(dice, LOTS).id },
    { type: 'setPush', lot: pick(dice, LOTS).id, push: pick(dice, ['low', 'normal', 'high']) }, { type: 'setFloor', amount: between(dice, 0, 1e6) }, { type: 'stash', good, dir: pick(dice, ['in', 'out']), qty: 20 },
    { type: 'hireMuscle', id }, { type: 'fireMuscle', id }, { type: 'guard', id, who: 'you' }, { type: 'guard', id, who: pick(dice, crewIds) },
    { type: 'assign', id, place, good }, { type: 'assign', id, place, good }, { type: 'hireDriver', id }, { type: 'hireDriver', id }, { type: 'coverPlace', id, place: pick(dice, [place, null]) }, { type: 'caught', choice: pick(dice, ['example', 'letOff']) }, ...(chance(dice, 0.1) ? [{ type: 'fireDriver' as const, id }] : []),
    { type: 'signDeal', good, size: between(dice, 0, 2) }, { type: 'order', good, qty: between(dice, 1, 300) }, { type: 'order', good, qty: between(dice, 1, 300) }, { type: 'toggleDealers', good }, { type: 'supplyDue', choice: pick(dice, ['pay', 'makeUp', 'refuse']) },
    ...(chance(dice, 0.1) ? [{ type: 'buyOut' as const, good }] : []),
    { type: 'fundraiser', yes: chance(dice, 0.7) }, { type: 'rivalOffer', yes: chance(dice, 0.3) }, { type: 'audit', choice: pick(dice, ['pay', 'lawyer', 'shred', 'surrender', 'bribe']) },
    { type: 'fireDamage', choice: pick(dice, ['repair', 'later', 'sell']) }, { type: 'strike', choice: pick(dice, ['demands', 'wait', 'force']) }, { type: 'setRent', lot: pick(dice, LOTS).id, rent: pick(dice, ['low', 'fair', 'high', 'high']) },
    { type: 'repair', lot: s.properties.find(p => p.burned)?.lot ?? 'bronx1' }, { type: pick(dice, ['buyFromRival', 'leanOnRival']), lot: pick(dice, s.rival.lots.length ? s.rival.lots : ['bronx1']) },
    ...(s.stage === 'wall' ? [
      { type: 'buyStock', stock, qty: between(dice, 1, 50000) }, { type: 'buyStock', stock, qty: 1e9 }, { type: 'sellStock', stock, qty: between(dice, 1, 90000) }, { type: 'buyPaper' }, { type: 'printTip' }, { type: 'printCorrection' }, { type: 'toggleManagers' },
      { type: 'runStory', stock, kind: pick(dice, ['smear', 'puff']) }, { type: 'sec', choice: pick(dice, ['pay', 'lawyer', 'refuse']) },
    ] as Move[] : []),
    { type: 'turf', choice: pick(dice, ['pay', 'split', 'refuse', 'leave']) }, { type: pick(dice, ['hitCrew', 'hitCrew', 'makePeace', 'bringIn', 'bringIn']), place },
    { type: 'streetMoney', place, about: pick(dice, ['crew', 'crew', 'loss'] as const), amount: between(dice, 500, 250000) }, { type: 'askSource', place, from: pick(dice, ['rusk', 'consigliere', 'hood'] as const) }, { type: 'trustReport', place, id: pick(dice, [null, 1, 2, 3, 4]) },
    { type: 'findRunner', place, guard: pick(dice, s.muscle)?.id ?? 0 }, { type: pick(dice, ['payRunner', 'payRunner', 'roughUpRunner', 'dropRunner'] as const), place }, { type: 'protectRunner', place, guard: pick(dice, s.muscle)?.id ?? 0 },
    ...(chance(dice, 0.2) ? [{ type: 'callTie' as const, place: pick(dice, everyone(s).flatMap(p => p.knows?.place ?? [])) ?? place, person: pick(dice, everyone(s).filter(p => p.knows))?.id ?? 0 }] : []), ...(chance(dice, 0.1) ? [{ type: 'cutTie' as const, person: pick(dice, everyone(s))?.id ?? 0 }] : []),
    { type: 'crewPrice', place, price: pick(dice, ['low', 'fair', 'high']) },
    { type: 'rusk', choice: pick(dice, ['pay', 'info', 'dumb', 'payDouble', 'payUsual', 'refuse', 'giveUp', 'fakeName', 'hold', 'wear', 'skip', 'rivalStash', 'ownRunner', 'decline', 'own', 'release']) }, { type: 'ruskPay', paying: chance(dice, 0.5) }, { type: 'ruskPay', paying: true, late: true }, { type: 'ruskPay', paying: true, makeUp: true },
    { type: 'visit', spot: pick(dice, ['gym', 'pawn', 'barber', 'diner']), action: pick(dice, ['train', 'buyGun', 'sellGun', 'vest', 'gossip', 'meet']) },
    { type: 'give', cause: pick(dice, CAUSES).key, amount: between(dice, 1, 60000) }, { type: 'donate', amount: between(dice, 1, 60000) },
    { type: 'bodega', good, dir: pick(dice, ['in', 'out']), qty: between(dice, 1, 80) },
    { type: 'bodegaDeal', action: 'open', room: pick(dice, [15, 20, 25, 30, 38, 40, 50, 60, 75, 80, 90, 100, 113, 120, 150, 200]) }, { type: 'bodegaDeal', action: pick(dice, ['accept', 'lean', 'walk', 'payOwed'] as const) }, { type: 'bodegaDeal', action: 'offer', rent: between(dice, 100, 3000), cut: pick(dice, [0.01, 0.02, 0.03]) }, { type: 'bodegaDeal', action: 'takeOver' }, { type: 'rat', action: pick(dice, ['ask', 'tape', 'drop'] as const) }, { type: 'rat', action: 'hitter', who: pick(dice, ['ghost', 'philly', 'kid'] as const), how: pick(dice, ['accident', 'robbery', 'message'] as const) }, ...(s.town.wronged ? [{ type: 'makeRight' as const, how: pick(dice, ['bills', 'gift'] as const) }] : []), { type: 'rat', action: 'bounty', amount: between(dice, 1000, 50000) }, { type: 'rat', action: 'hurt', how: pick(dice, ['scare', 'arm', 'hospital', 'kill'] as const) },
    { type: 'continue' }, { type: 'offer', yes: true }, { type: 'offer', yes: false }, { type: 'foundBag', take: chance(dice, 0.5) }, { type: 'sitDown', yes: chance(dice, 0.7) },
    { type: 'cops', choice: pick(dice, ['run', 'shoot', 'bribe', 'surrender', 'lawyer', 'talk']) }, { type: 'goons', choice: pick(dice, ['pay', 'run', 'shoot']) },
    { type: 'mugging', choice: pick(dice, ['fight', 'handOver']) }, { type: 'robbery', choice: pick(dice, ['self', 'crew', 'victim', 'letGo']) }, { type: 'arrest', choice: pick(dice, ['bail', 'lawyer', 'judge', 'judge', 'dirtyCop', 'leave']), lawyer: pick(dice, [undefined, pick(dice, s.lawyers)?.id]) },
    { type: 'lawyerCaught', choice: pick(dice, ['cutLoose', 'send', 'fall']) }, { type: 'court', action: 'settle' }, { type: 'court', action: 'call', key: pick(dice, Object.keys(s.town.backed ?? { mayor: 0 })) }, { type: 'court', action: pick(dice, ['defend', 'judge']), lawyer: pick(dice, s.lawyers)?.id ?? 0 }, { type: 'theft', choice: pick(dice, ['forgive', 'fire', 'example', 'roughUp']) },
  ]);
};

test('random endless runs stay sane and replay exactly', () => {
  const used = new Set<string>();
  // Enough games that even the rarest thing, a runner's arrest, comes up more than once.
  for (let seed = 1; seed <= 250; seed++) {
    const dice = { rng: seed };
    let run = startRun(0, seed);
    // Rich from the start, so the crew stage opens right away.
    run.state.cash = 5e6;
    // Half of them start with a lieutenant, which opens real estate too.
    if (seed % 2) Object.assign(run.state, { crew: [{ ...talent, id: 900, name: 'Izzy', skill: 60, smarts: 100, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], skimmed: 0 }], lieutenant: 900 });
    // Others have someone who has earned the job.
    else run.state.crew = [{ ...talent, id: 901, name: 'Dee', skill: 60, share: 0.15, rep: 3, loyalty: 100, hiredOn: 1, post: null, reports: [], goals: [], goodDays: 10, skimmed: 0 }];
    // A careless one with a full bag on the hottest corner won't last long.
    if (seed % 4 === 2) Object.assign(run.state.crew[0], { smarts: 1, post: { place: 'midtown', good: 'weed', stock: 300, paid: 700 } });
    // Some have cleaned enough for Wall Street.
    if (seed % 4 === 3) Object.assign(run.state, { stage: 'wall', record: { ...run.state.record, cleaned: 2e7 }, bank: 3e7, wall: { ...run.state.wall, sec: { heat: 100, met: false, nextVisit: 0 } } });
    // And some have a few buildings that the IRS already has its eye on.
    if (seed % 4 === 1) {
      run.state.irs = { heat: 100, met: true, nextVisit: 0 };
      run.state.properties = ['bronx1', 'bronx2', 'harlem3', 'coney2'].map(lot => ({ lot, paid: 500000, push: 'high', rent: 'high', mood: 40, strikeUntil: 0, closedUntil: 0, burned: lot === 'bronx1' }));
    }
    // Some have a case against them, and friends in office.
    if (seed % 3 === 0) {
      run.state.courtCase = { since: 1, nextStar: 6, nextTry: 2, losses: seed % 2 ? 2 : 0, calls: {} };
      run.state.town.backed = { mayor: 50000, harlemCouncil: 9000, bronxAlderman: 2000 };
      run.state.lawyers = seed % 2 ? [{ ...counsel, id: 902, skill: 20, ethics: 5, connections: 0 }, { ...counsel, id: 903 }] : [];
    }
    // A few owe a supplier an order that's almost due.
    if (seed % 5 === 2) run.state.supplies = { weed: { good: 'weed', deal: { good: 'weed', size: 0, endsOn: 6, bought: 0, owed: 0, dealers: false }, war: null, awayUntil: 0 } };
    // And in a few, a boss at war with you has just answered your consigliere.
    if (seed % 50 === 7) {
      run.state.turf.harlem!.status = 'war';
      run.state.pending.push({ type: 'sitDown', who: 'harlem', ask: 'peace', size: 'half' });
    }
    run.state.record.sold = { coke: 1e4, heroin: 1e4, acid: 1e4, weed: 1e4, speed: 1e4, ludes: 1e4 };
    const start = structuredClone(run.state);
    for (let i = 0; i < 1500 && !run.state.over; i++) {
      const { crew, candidates, muscle, muscleCandidates, drivers, driverCandidates } = run.state;
      const next = playMove(run, randomMove(dice, [...crew, ...candidates, ...muscle, ...muscleCandidates, ...drivers, ...driverCandidates].map(r => r.id).concat(0), run.state));
      if (next !== run) used.add(next.moves[next.moves.length - 1].type);
      const before = run.state;
      run = next;
      const s = run.state;
      expect(Math.min(s.cash, s.bank, s.debt, s.health, ...s.crew.map(r => r.post?.stock ?? 0))).toBeGreaterThanOrEqual(0);
      expect(Object.values(s.stash).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(s.stashSpace);
      // The books have to explain every dollar, give or take rounding.
      const written = net(s.books.today) - net(before.books.today) + (s.day > before.day && !s.over ? net(s.books.days[0]) : 0);
      expect(Math.abs(equity(s) - equity(before) - written)).toBeLessThan(10);
      expect(Number.isInteger(s.cash) && Number.isInteger(s.bank)).toBe(true);
      expect([s.irs.heat, s.wall.sec.heat].every(heat => heat >= 0 && heat <= 100)).toBe(true);
      expect(COMPANIES.every(c => s.wall.stocks[c.id].fair > 0 && s.wall.stocks[c.id].shares >= 0)).toBe(true);
      // A guard on an informant is only there while there's somebody to protect, and is the only one.
      for (const m of s.muscle) if (m.watching) expect([!!s.turf[m.watching]?.informant, s.muscle.filter(o => o.watching === m.watching).length, m.guards]).toEqual([true, 1, null]);
      // Nobody in another crew shares a name with somebody else you know there.
      const friends = everyone(s).flatMap(p => p.knows?.name ?? []);
      expect(new Set(friends).size).toBe(friends.length);
      expect(everyone(s).every(p => p.connections >= 0 && p.connections <= 100 && p.knows !== undefined)).toBe(true);
      expect(s.rival.lots.some(lot => s.properties.some(p => p.lot === lot))).toBe(false);
      expect(new Set(s.crew.filter(r => r.post).map(r => r.post?.place)).size).toBe(s.crew.filter(r => r.post).length);
    }
    const again = run.moves.reduce((r, move) => playMove(r, move), { ...run, moves: [] as Move[], state: start });
    expect(again.state).toEqual(run.state);
    if (seed === 1) expect(replay(0, seed, run.moves)).not.toEqual(run.state); // the extra cash isn't in the seed
  }
  for (const type of ['hire', 'fire', 'assign', 'recall', 'raise', 'checkBooks', 'promote', 'buyRoom', 'arrest', 'theft', 'mugging', 'robbery', 'hireMuscle', 'fireMuscle', 'guard', 'hireLawyer', 'fireLawyer', 'buyStashSpace', 'endDay', 'buyLot', 'sellLot', 'setPush', 'setFloor', 'signDeal', 'order', 'toggleDealers', 'supplyDue', 'buyOut', 'fundraiser', 'hireConsigliere', 'fireConsigliere', 'sendConsigliere', 'sitDown', 'takeTip', 'streetMoney', 'trustReport', 'findRunner', 'payRunner', 'protectRunner', 'roughUpRunner', 'dropRunner', 'callTie', 'cutTie', 'court', 'hireDriver', 'fireDriver', 'coverPlace', 'handOff', 'caught', 'rivalOffer', 'audit', 'fireDamage', 'strike', 'setRent', 'repair', 'buyFromRival', 'leanOnRival', 'buyStock', 'sellStock', 'buyPaper', 'runStory', 'printCorrection', 'printTip', 'toggleManagers', 'sec']) expect(used).toContain(type);
}, 180000);
