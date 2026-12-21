import { expect, test } from 'vitest';
import type { Move } from '../src/game/moves';
import { replay } from '../src/game/run';
import type { GameLength } from '../src/game/types';
import fixtures from './fixtures/originalRuns.json';

// Recorded from the original single-page version. The 30 and 90-day games still play that way.
// Endless has grown since, so it isn't covered here. If one breaks, the rules changed:
// raise RULES_VERSION and record new runs.
test.each(fixtures)('seed $seed plays out like the original ($days days)', ({ days, seed, moves, expected }) => {
  const state = replay(days as GameLength, seed, moves as Move[]);
  expect(state).toMatchObject(expected);
});
