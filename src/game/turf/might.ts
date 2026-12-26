import { TURF } from '../config/turf';
import { lieutenant } from '../crew/members';
import { points } from '../crew/ratings';
import type { GameState, Guard } from '../types';

/** Your muscle, guns and lieutenant, without respect. */
export function streetMight(s: GameState, guards: readonly Guard[] = s.muscle): number {
  const { perStrength, lieutenant: boss, perGun } = TURF.might;
  return Math.round(guards.reduce((sum, m) => sum + points(m.strength) * perStrength, 0)) + (lieutenant(s) ? boss : 0) + s.guns * perGun;
}

/** How strong you are, to compare with a crew. In a fight, only the guards you send count. */
export const might = (s: GameState, guards?: readonly Guard[]) => streetMight(s, guards) + s.respect * TURF.might.perRespect;
