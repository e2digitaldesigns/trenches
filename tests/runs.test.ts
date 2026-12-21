import { describe, expect, test } from 'vitest';
import type { Move } from '../src/game/moves';
import { restoreRun } from '../src/game/restoreRun';
import { playMove, startRun, type Run } from '../src/game/run';
import { fromSaveCode, toSaveCode } from '../src/game/saveCode';

const play = (run: Run, ...moves: Move[]) => moves.reduce(playMove, run);
const sample = () => play(startRun(0, 42), { type: 'money', kind: 'deposit', amount: 500 }, { type: 'travel', to: 'harlem' });

describe('moves', () => {
  test('are recorded', () => expect(sample().moves).toHaveLength(2));

  test('that are not allowed change nothing', () => {
    const run = startRun(30, 1);
    expect(play(run, { type: 'heal' }, { type: 'finish' }, { type: 'travel', to: 'bronx' })).toBe(run);
  });

  test('other than an answer are blocked during an encounter', () => {
    const run = startRun(30, 1);
    run.state.pending = [{ type: 'coat', price: 100 }];
    expect(playMove(run, { type: 'travel', to: 'harlem' })).toBe(run);
    expect(playMove(run, { type: 'offer', yes: true }).state.space).toBe(140);
  });
});

describe('save codes', () => {
  test('bring back the same run', async () => {
    const run = sample();
    expect(await fromSaveCode(await toSaveCode(run))).toEqual(run);
  });

  test('ignore edited money', async () => {
    const run = sample();
    const edited = { ...run, state: { ...run.state, cash: 9e9 } };
    expect((await fromSaveCode(await toSaveCode(edited)))?.state.cash).toBe(run.state.cash);
  });

  test('reject anything else', async () => {
    const code = await toSaveCode(sample());
    expect(await fromSaveCode('hello')).toBeNull();
    expect(await fromSaveCode(code.slice(0, -20))).toBeNull();
  });
});

describe('saves', () => {
  test('from an older version get what is missing filled in', () => {
    const old = JSON.parse(JSON.stringify(sample()));
    delete old.state.record;
    delete old.state.stage;
    const restored = restoreRun(old);
    expect(restored?.state.stage).toBe('street');
    expect(restored?.state.record.donated).toBe(0);
    expect(restored?.state.cash).toBe(old.state.cash);
  });

  test('that make no sense are ignored', () => {
    expect(restoreRun(null)).toBeNull();
    expect(restoreRun({ moves: [], state: {} })).toBeNull();
  });
});
