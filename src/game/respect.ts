import { RESPECT } from './config/respect';
import { hasPerk } from './perks';
import { isEndless } from './selectors';
import type { GameState } from './types';

/** Word is out about what happens to people who steal from you. */
export const isScared = (s: GameState) => s.day <= s.scaredUntil;
/** A longer scare is never cut short by a smaller one. */
export function scareThieves(s: GameState, days: number = RESPECT.scaredDays) {
  s.scaredUntil = Math.max(s.scaredUntil, s.day + days);
}

/** How often robberies happen, compared to normal. */
export const robberyRate = (s: GameState) => (isScared(s) || hasPerk(s, 'noRobberies') ? 0 : isEndless(s) ? RESPECT.robberies[s.respect] : 1);

export function changeRespect(s: GameState, by: 1 | -1) {
  s.respect = Math.max(0, Math.min(RESPECT.max, s.respect + by));
  s.respectSince = s.day;
}

/** The street forgets why it was afraid of you. */
export function fadeRespect(s: GameState) {
  if (!hasPerk(s, 'respect') && s.respect > RESPECT.start && s.day - s.respectSince >= RESPECT.fadesEvery) changeRespect(s, -1);
}
