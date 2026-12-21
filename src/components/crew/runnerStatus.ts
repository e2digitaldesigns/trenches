import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { isLaidUp } from '../../game/crew/members';
import { guardsOf } from '../../game/crew/muscle';
import { listNames } from '../../game/format';
import type { GameState, Runner } from '../../game/types';

/** One line on what someone is doing. */
export function runnerStatus(s: GameState, r: Runner): string {
  if (isLaidUp(s, r)) return `Laid up through day ${r.laidUpUntil}`;
  if (r.id === s.lieutenant) return 'Your lieutenant';
  if (!r.post) return 'Needs a corner';
  const { place, good, stock } = r.post;
  const guards = guardsOf(s, r.id).map(g => g.name);
  return `${placeById(place).name}, ${stock} ${goodById(good).name.toLowerCase()} left${guards.length ? `, with ${listNames(guards)}` : ''}`;
}
