import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { guardsOf } from '../../game/crew/muscle';
import { listNames } from '../../game/format';
import type { GameState, Runner } from '../../game/types';

/** One line on what someone is doing. */
export function runnerStatus(s: GameState, r: Runner): string {
  if (r.id === s.lieutenant) return 'Your lieutenant';
  if (!r.post) return 'Needs a corner';
  const guards = guardsOf(s, r.id).map(g => g.name);
  return `${placeById(r.post.place).name}, ${goodById(r.post.good).name.toLowerCase()}${guards.length ? `, with ${listNames(guards)}` : ''}`;
}
