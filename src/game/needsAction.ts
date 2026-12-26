import { RUSK } from './config/rusk';
import { yourBodegas } from './town/bodegas';
import type { GameState } from './types';

/** Something is waiting on you. */
export const needsAction = (s: GameState) =>
  !!s.courtCase || !!s.town?.setUp || !!s.town?.wronged || !!s.rusk.owed || (s.rusk.met && !s.rusk.owned && !s.rusk.dead && s.rusk.mood < RUSK.angryAt) || yourBodegas(s).some(([, b]) => !!b.owed);
