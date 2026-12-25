import { GOONS } from '../../game/config/goons';
import { goonChance } from '../../game/goons';
import { isEndless } from '../../game/selectors';
import { stuMood } from '../../game/stu';
import type { GameState } from '../../game/types';

export function debtNote(s: GameState): string {
  if (goonChance(s)) return 'Goons are looking for you';
  if (s.debt >= GOONS.start) return `No goons through day ${s.graceUntil}`;
  return isEndless(s) ? `Stu ${stuMood(s)}` : '';
}
