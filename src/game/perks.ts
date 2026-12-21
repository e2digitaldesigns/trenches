import { FUNDRAISER_LIST } from './config/fundraisers';
import { say } from './log';
import type { GameState, PerkId } from './types';

/** Perks work through the day they're good for, and are gone the day after. */
export const hasPerk = (s: GameState, id: PerkId) => s.perks[id] !== undefined;

export function endPerks(s: GameState) {
  for (const { id, over } of FUNDRAISER_LIST) {
    const until = s.perks[id];
    if (until === undefined || until >= s.day) continue;
    delete s.perks[id];
    say(s, over);
  }
}
