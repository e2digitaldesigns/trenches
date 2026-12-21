import { ESTATE } from '../config/estate';
import { money } from '../format';
import { say } from '../log';
import type { GameState } from '../types';

/** From here on, cash is dirty and the bank is clean. The bank only vouches for so much of what's already there. */
export function openEstate(s: GameState) {
  const returned = Math.max(0, s.bank - ESTATE.cleanAtStart);
  s.bank -= returned;
  s.cash += returned;
  if (returned) say(s, `The bank handed back ${money(returned)} and asked you not to explain it.`);
}
