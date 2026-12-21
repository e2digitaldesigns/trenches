import { expect, test } from 'vitest';
import { GOODS } from '../src/game/config/goods';
import { PLACES } from '../src/game/config/places';
import type { Move } from '../src/game/moves';
import { between, pick } from '../src/game/rng';
import { playMove, replay, startRun } from '../src/game/run';

const randomMove = (dice: { rng: number }, crewIds: number[]): Move => {
  const good = pick(dice, GOODS).id;
  const place = pick(dice, PLACES).id;
  const id = pick(dice, crewIds);
  return pick<Move>(dice, [
    { type: 'travel', to: place }, { type: 'travel', to: place }, { type: 'buy', good, qty: 50 }, { type: 'sell', good, qty: 50 },
    { type: 'hire', id }, { type: 'fire', id }, { type: 'raise', id }, { type: 'recall', id }, { type: 'checkBooks', id }, { type: 'promote', id }, { type: 'buyRoom' }, { type: 'hireLawyer' }, { type: 'fireLawyer' },
    { type: 'hireMuscle', id }, { type: 'fireMuscle', id }, { type: 'guard', id, who: 'you' }, { type: 'guard', id, who: pick(dice, crewIds) },
    { type: 'assign', id, place, good, budget: between(dice, 1, 2e6) }, { type: 'assign', id, place, good, budget: between(dice, 1, 2e6) },
    { type: 'continue' }, { type: 'offer', yes: true }, { type: 'offer', yes: false },
    { type: 'cops', choice: pick(dice, ['run', 'shoot', 'bribe', 'surrender']) }, { type: 'goons', choice: pick(dice, ['pay', 'run', 'shoot']) },
    { type: 'mugging', choice: pick(dice, ['fight', 'handOver']) }, { type: 'robbery', choice: pick(dice, ['self', 'crew', 'letGo']) }, { type: 'arrest', choice: pick(dice, ['bail', 'lawyer', 'dirtyCop', 'leave']) }, { type: 'theft', choice: pick(dice, ['forgive', 'fire', 'example']) },
  ]);
};

test('random endless runs stay sane and replay exactly', () => {
  const used = new Set<string>();
  for (let seed = 1; seed <= 40; seed++) {
    const dice = { rng: seed };
    let run = startRun(0, seed);
    // Rich from the start, so the crew stage opens right away.
    run.state.cash = 5e6;
    const start = structuredClone(run.state);
    for (let i = 0; i < 1500 && !run.state.over; i++) {
      const { crew, candidates, muscle, muscleCandidates } = run.state;
      const next = playMove(run, randomMove(dice, [...crew, ...candidates, ...muscle, ...muscleCandidates].map(r => r.id).concat(0)));
      if (next !== run) used.add(next.moves[next.moves.length - 1].type);
      run = next;
      const s = run.state;
      expect(Math.min(s.cash, s.bank, s.debt, s.health, ...s.crew.map(r => r.post?.budget ?? 0))).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(s.cash)).toBe(true);
      expect(new Set(s.crew.filter(r => r.post).map(r => r.post?.place)).size).toBe(s.crew.filter(r => r.post).length);
    }
    const again = run.moves.reduce((r, move) => playMove(r, move), { ...run, moves: [] as Move[], state: start });
    expect(again.state).toEqual(run.state);
    if (seed === 1) expect(replay(0, seed, run.moves)).not.toEqual(run.state); // the extra cash isn't in the seed
  }
  for (const type of ['hire', 'fire', 'assign', 'recall', 'raise', 'checkBooks', 'promote', 'buyRoom', 'arrest', 'theft', 'mugging', 'robbery', 'hireMuscle', 'fireMuscle', 'guard', 'hireLawyer', 'fireLawyer']) expect(used).toContain(type);
}, 60000);
