import { rivalAt } from '../config/turf';
import type { GameState, Guard } from '../types';
import { isAway } from './muscle';

/** What a guard is doing if they can't guard anyone right now, or null if they're around. */
export function guardJob(s: GameState, guard: Guard): string | null {
  if (!isAway(s, guard)) return null;
  const { id, watching, awayUntil } = guard;
  if (watching) return `Protecting ${s.turf[watching]?.informant?.name ?? 'somebody'} from ${rivalAt(watching)!.crew}`;
  const talking = Object.values(s.turf).some(t => t?.looking?.guard === id);
  return `Out ${talking ? 'finding somebody to talk to' : 'fighting'}, back day ${awayUntil}`;
}
