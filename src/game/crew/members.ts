import type { GameState, Runner } from '../types';

export const findRunner = (s: GameState, id: number) => s.crew.find(r => r.id === id);
export const lieutenant = (s: GameState) => s.crew.find(r => r.id === s.lieutenant);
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

/** Takes someone off the crew. Whatever is left of their budget comes back to you. */
export function removeRunner(s: GameState, r: Runner) {
  s.cash += r.post?.budget ?? 0;
  s.crew = s.crew.filter(other => other.id !== r.id);
  if (s.lieutenant === r.id) s.lieutenant = null;
  for (const m of s.muscle) if (m.guards === r.id) m.guards = null;
}
