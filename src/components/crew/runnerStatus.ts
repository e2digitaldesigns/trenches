import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { guardOf } from '../../game/crew/muscle';
import type { GameState, Runner } from '../../game/types';

/** One line on what someone is doing. */
export function runnerStatus(s: GameState, r: Runner): string {
  if (r.id === s.lieutenant) return 'Your lieutenant';
  if (!r.post) return 'Needs a corner';
  const guard = guardOf(s, r.id);
  return `${placeById(r.post.place).name}, ${goodById(r.post.good).name.toLowerCase()}${guard ? `, with ${guard.name}` : ''}`;
}
