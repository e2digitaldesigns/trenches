import { expect, test } from 'vitest';
import { STAGES } from '../src/game/config/stages';
import { newGame } from '../src/game/newGame';
import { checkStage } from '../src/game/stages';
import type { GameLength } from '../src/game/types';

const richGame = (days: GameLength) => ({ ...newGame(days, 1), cash: 300000 });
const allBuilt = STAGES.map(stage => ({ ...stage, built: true }));

test('a stage opens once it is built and you are rich enough', () => {
  const s = richGame(0);
  checkStage(s, allBuilt);
  expect(s.stage).toBe('crew');
  expect(s.pending).toEqual([{ type: 'stage', stage: 'crew' }]);
  expect(s.candidates).toHaveLength(3);
});

test.each([
  ['the stage is not built', richGame(0), STAGES.map(stage => ({ ...stage, built: stage.id === 'street' }))],
  ['you are not rich enough', newGame(0, 1), allBuilt],
  ['the game has a last day', richGame(90), allBuilt],
])('nothing opens when %s', (_, s, stages) => {
  checkStage(s, stages);
  expect(s.stage).toBe('street');
});
