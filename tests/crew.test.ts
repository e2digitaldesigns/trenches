import { describe, expect, test } from 'vitest';
import { CREW } from '../src/game/config/crew';
import { maxBudget } from '../src/game/crew/posts';
import { applyMove, type Move } from '../src/game/moves';
import { newGame } from '../src/game/newGame';
import { worth } from '../src/game/selectors';
import type { GameState, Runner } from '../src/game/types';

const runner = (id: number, more: Partial<Runner> = {}): Runner => ({
  id, name: `Runner ${id}`, skill: 3, heat: 1, wage: 3000, loyalty: 100, hiredOn: 1, post: null, reports: [], skimmed: 0, ...more,
});
const game = (more: Partial<GameState> = {}): GameState => ({ ...newGame(0, 7), stage: 'crew', day: 30, cash: 3e6, debt: 0, crew: [runner(1), runner(2)], ...more });
const posted = { place: 'midtown', good: 'acid', budget: 50000 } as const;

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
    const s = play(game(), { type: 'assign', id: 1, ...posted });
    expect(applyMove(s, { type: 'assign', id: 2, ...posted })).toBeNull();
  });

  test('never create or lose money when runners come and go', () => {
    const start = game();
    const sent = play(start, { type: 'assign', id: 1, place: 'coney', good: 'coke', budget: 1e9 });
    expect(sent.crew[0].post?.budget).toBe(maxBudget('coke'));
    expect(worth(sent)).toBe(worth(start));
    expect(play(sent, { type: 'recall', id: 1 }).cash).toBe(start.cash);
    expect(play(sent, { type: 'fire', id: 1 }).cash).toBe(start.cash);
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

  test('insults an honest runner', () => {
    const after = play(game({ crew: [runner(1, { loyalty: 80 })] }), { type: 'checkBooks', id: 1 });
    expect(after.pending.some(p => p.type === 'theft')).toBe(false);
    expect(after.crew[0].loyalty).toBe(80 + CREW.loyalty.insulted);
  });
});

describe('arrests', () => {
  const jailed = () => game({ crew: [runner(1, { loyalty: 40, post: { ...posted } })], pending: [{ type: 'arrest', runner: 1, bail: 20000 }] });

  test('bail keeps the runner', () => {
    const s = jailed();
    const after = play(s, { type: 'arrest', choice: 'bail' });
    expect(after.cash).toBe(s.cash - 20000);
    expect(after.crew[0].loyalty).toBe(40 + CREW.loyalty.bail);
  });

  test('leaving them returns what is left of the budget', () => {
    const s = jailed();
    const after = play(s, { type: 'arrest', choice: 'leave' });
    expect(after.crew).toHaveLength(0);
    expect(after.cash).toBe(s.cash + posted.budget);
    expect(after.record.abandoned).toBe(1);
  });
});

describe('the lieutenant', () => {
  test('has to earn it', () => {
    expect(applyMove(game({ day: CREW.lieutenantAfter }), { type: 'promote', id: 1 })).toBeNull();
    const s = play(game(), { type: 'assign', id: 1, ...posted }, { type: 'promote', id: 1 });
    expect(s.lieutenant).toBe(1);
    expect(s.crew[0].post).toBeNull();
    expect(applyMove(s, { type: 'promote', id: 2 })).toBeNull();
    expect(applyMove(s, { type: 'assign', id: 1, ...posted })).toBeNull();
  });
});

test('missing payroll hurts everyone', () => {
  const after = play(game({ cash: 100, day: 31 }), { type: 'travel', to: 'harlem' });
  for (const r of after.crew) expect(r.loyalty).toBeLessThanOrEqual(100 + CREW.loyalty.unpaid + CREW.loyalty.driftUp);
});
