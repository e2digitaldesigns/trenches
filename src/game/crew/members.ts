import { CREW } from '../config/crew';
import { emptyBagOf } from './stock';
import type { GameState, Runner } from '../types';

export const findRunner = (s: GameState, id: number) => s.crew.find(r => r.id === id);
export const lieutenant = (s: GameState) => s.crew.find(r => r.id === s.lieutenant);
export const isLaidUp = (s: GameState, r: Runner) => (r.laidUpUntil ?? 0) >= s.day;
/** Everyone except the lieutenant. */
export const runners = (s: GameState) => s.crew.filter(r => r.id !== s.lieutenant);
export const hasRoom = (s: GameState) => runners(s).length < s.crewRoom;

export function changeLoyalty(r: Runner, by: number) {
  r.loyalty = Math.max(0, Math.min(100, r.loyalty + by));
}

export function clearReports(r: Runner) {
  r.reports = [];
  r.goals = [];
}

export function changeRep(r: Runner, by: 1 | -1) {
  r.rep = Math.max(0, Math.min(CREW.repMax, r.rep + by));
}

/** Takes someone off the crew. Whatever they're holding goes back to the stash. */
export function removeRunner(s: GameState, r: Runner) {
  if (r.post) emptyBagOf(s, r.post);
  s.crew = s.crew.filter(other => other.id !== r.id);
  if (s.lieutenant === r.id) s.lieutenant = null;
  for (const m of s.muscle) if (m.guards === r.id) m.guards = null;
}
