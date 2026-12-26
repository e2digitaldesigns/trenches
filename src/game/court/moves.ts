import type { GameState } from '../types';
import { buyJudge, setDefender, settle } from './courtCase';
import { mayGetCaught } from './dirty';
import { callFavor } from './favors';

export type CourtMove =
  | { action: 'defend' | 'judge'; lawyer: number }
  | { action: 'call'; key: string }
  | { action: 'settle' };

/** What you can do about the case against you. */
export function goToCourt(s: GameState, move: CourtMove): boolean {
  switch (move.action) {
    case 'defend': return setDefender(s, move.lawyer);
    case 'call': return callFavor(s, move.key);
    case 'settle': return settle(s);
    case 'judge': {
      const lawyer = buyJudge(s, move.lawyer);
      if (lawyer) mayGetCaught(s, lawyer);
      return lawyer !== null;
    }
  }
}
