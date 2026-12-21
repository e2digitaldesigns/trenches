import { GOONS } from '../../game/config/goons';
import { goonChance } from '../../game/goons';
import type { GameState } from '../../game/types';

export function debtNote(s: GameState): string {
  if (goonChance(s)) return 'Goons are looking for you';
  return s.debt >= GOONS.start ? `No goons through day ${s.graceUntil}` : '';
}
