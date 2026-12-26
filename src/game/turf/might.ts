import { TURF } from '../config/turf';
import { lieutenant } from '../crew/members';
import { points } from '../crew/ratings';
import type { GameState } from '../types';

/** Your muscle, guns and lieutenant, without respect. */
export function streetMight(s: GameState): number {
  const { perStrength, lieutenant: boss, perGun } = TURF.might;
  return Math.round(s.muscle.reduce((sum, m) => sum + points(m.strength) * perStrength, 0)) + (lieutenant(s) ? boss : 0) + s.guns * perGun;
}

/** How strong you are, to compare with a crew. */
export const might = (s: GameState) => streetMight(s) + s.respect * TURF.might.perRespect;
