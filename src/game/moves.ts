import { donate } from './charity';
import { finish } from './finish';
import { payGoons, runFromGoons, shootGoons } from './goons';
import { moveMoney, moveStash, type MoneyMove } from './homeBase';
import { heal } from './hospital';
import { answerOffer } from './offers';
import { bribeCops, runFromCops, shootCops, surrender } from './police';
import { checkStage } from './stages';
import { buy, drop, sell, tossGun } from './trade';
import { travel } from './travel';
import type { GameState, GoodId, Pending, PlaceId } from './types';

export type FreeMove =
  | { type: 'travel'; to: PlaceId }
  | { type: 'buy' | 'sell' | 'drop'; good: GoodId; qty: number }
  | { type: 'money'; kind: MoneyMove; amount: number }
  | { type: 'stash'; good: GoodId; dir: 'in' | 'out'; qty: number }
  | { type: 'tossGun' | 'heal' | 'donate' | 'finish' };

/** Answers to whatever is waiting on the player. */
export type Answer =
  | { type: 'offer'; yes: boolean }
  | { type: 'cops'; choice: 'run' | 'shoot' | 'bribe' | 'surrender' }
  | { type: 'goons'; choice: 'pay' | 'run' | 'shoot' };

/** Everything a player can do. Moves are plain data, so a run can be recorded and replayed. */
export type Move = FreeMove | Answer;

function answer(s: GameState, waiting: Pending, move: Move): boolean {
  if (waiting.type === 'cops') {
    if (move.type !== 'cops') return false;
    return { run: runFromCops, shoot: shootCops, bribe: bribeCops, surrender }[move.choice](s, waiting);
  }
  if (waiting.type === 'goons') {
    if (move.type !== 'goons') return false;
    return { pay: payGoons, run: runFromGoons, shoot: shootGoons }[move.choice](s, waiting);
  }
  return move.type === 'offer' && answerOffer(s, waiting, move.yes);
}

function act(s: GameState, move: Move): boolean {
  switch (move.type) {
    case 'travel': return travel(s, move.to);
    case 'buy': return buy(s, move.good, move.qty);
    case 'sell': return sell(s, move.good, move.qty);
    case 'drop': return drop(s, move.good, move.qty);
    case 'money': return moveMoney(s, move.kind, move.amount);
    case 'stash': return moveStash(s, move.good, move.dir, move.qty);
    case 'tossGun': return tossGun(s);
    case 'heal': return heal(s);
    case 'donate': return donate(s);
    case 'finish': return finish(s);
    default: return false; // an answer with nothing waiting
  }
}

/** Plays one move on a copy of the state. Returns null if the move isn't allowed. */
export function applyMove(state: GameState, move: Move): GameState | null {
  if (state.over) return null;
  const s = structuredClone(state);
  const waiting = s.pending[0];
  if (!(waiting ? answer(s, waiting, move) : act(s, move))) return null;
  checkStage(s);
  return s;
}
