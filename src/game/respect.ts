import { RESPECT } from './config/respect';
import { isEndless } from './selectors';
import type { GameState } from './types';

/** How often robberies happen, compared to normal. */
export const robberyRate = (s: GameState) => (isEndless(s) ? RESPECT.robberies[s.respect] : 1);

export function changeRespect(s: GameState, by: 1 | -1) {
  s.respect = Math.max(0, Math.min(RESPECT.max, s.respect + by));
  s.respectSince = s.day;
}

/** The street forgets why it was afraid of you. */
export function fadeRespect(s: GameState) {
  if (s.respect > RESPECT.start && s.day - s.respectSince >= RESPECT.fadesEvery) changeRespect(s, -1);
}
