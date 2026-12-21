import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import type { GameState, Runner } from '../../game/types';

/** One line on what someone is doing. */
export function runnerStatus(s: GameState, r: Runner): string {
  if (r.id === s.lieutenant) return 'Your lieutenant';
  return r.post ? `${placeById(r.post.place).name}, ${goodById(r.post.good).name.toLowerCase()}` : 'Needs a corner';
}
