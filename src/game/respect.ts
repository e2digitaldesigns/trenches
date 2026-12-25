import { PLACES } from './config/places';
import { RESPECT } from './config/respect';
import { findRunner } from './crew/members';
import { hasPerk } from './perks';
import { isEndless } from './selectors';
import type { GameState, PlaceId } from './types';

/** Word is out about what happens to people who steal from you. */
export const isScared = (s: GameState) => s.day <= s.scaredUntil;
/** A longer scare is never cut short by a smaller one. */
export function scareThieves(s: GameState, days: number = RESPECT.scaredDays) {
  s.scaredUntil = Math.max(s.scaredUntil, s.day + days);
}

/** Every borough starts at the same respect. */
export const newStanding = (level: number = RESPECT.start): GameState['standing'] =>
  Object.fromEntries(PLACES.map(p => [p.id, { level, since: 1 }])) as GameState['standing'];

/** How a borough sees you, from 0 to 10. */
export const localRespect = (s: GameState, place: PlaceId = s.at) => s.standing[place].level;

/** How often robberies happen in a borough, compared to normal. */
export const robberyRate = (s: GameState, place: PlaceId = s.at) =>
  isScared(s) || hasPerk(s, 'noRobberies') ? 0 : isEndless(s) ? RESPECT.robberies[localRespect(s, place)] : 1;

/** Where a runner works, or where you are if they have no corner. */
export const placeOf = (s: GameState, id: number | null): PlaceId => (id === null ? s.at : findRunner(s, id)?.post?.place ?? s.at);

/** Raises or lowers respect in one borough, or everywhere. Your overall respect is the average. */
export function changeRespect(s: GameState, by: number, where: PlaceId | 'all' = s.at) {
  for (const { id } of PLACES) {
    if (where !== 'all' && where !== id) continue;
    const local = s.standing[id];
    local.level = Math.max(0, Math.min(RESPECT.max, local.level + by));
    local.since = s.day;
  }
  syncRespect(s);
}

export function syncRespect(s: GameState) {
  s.respect = Math.round(PLACES.reduce((sum, p) => sum + s.standing[p.id].level, 0) / PLACES.length);
  s.respectSince = s.day;
}

/** The street forgets why it was afraid of you, one borough at a time. */
export function fadeRespect(s: GameState) {
  if (hasPerk(s, 'respect')) return;
  let faded = false;
  for (const { id } of PLACES) {
    const local = s.standing[id];
    if (local.level <= RESPECT.start || s.day - local.since < RESPECT.fadesEvery) continue;
    local.level--;
    local.since = s.day;
    faded = true;
  }
  if (faded) syncRespect(s);
}
