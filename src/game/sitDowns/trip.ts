import { SIT_DOWN } from '../config/sitDowns';
import type { GameState, SitDownWho } from '../types';

export const newSitDowns = (): GameState['sitDowns'] => ({ away: null, homeUntil: 0, refused: {} });

/** Your consigliere, unless you don't have one or they're away at a sit-down. */
export const consigliereAtHome = (s: GameState) => (s.sitDowns.away ? null : s.consigliere);

export const isMeeting = (s: GameState, who: SitDownWho) => s.sitDowns.away?.who === who;

/** Ends the trip, however it went. The rest counts for you, so a new consigliere doesn't skip it. */
export function comeHome(s: GameState) {
  s.sitDowns.away = null;
  s.sitDowns.homeUntil = s.day + SIT_DOWN.rest;
}

/** They won't sit down with anyone from you for a while. */
export function refuse(s: GameState, who: SitDownWho, days: number = SIT_DOWN.refused) {
  s.sitDowns.refused[who] = s.day + days;
}
