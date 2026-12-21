import { placeById } from './config/places';
import { passDay } from './day';
import { isLastDay } from './selectors';
import type { GameState, PlaceId } from './types';

/** Rides the train to another neighborhood, which takes a day. */
export function travel(s: GameState, to: PlaceId): boolean {
  if (to === s.at || isLastDay(s)) return false;
  s.at = to;
  const { line, name } = placeById(to);
  passDay(s, { news: `Took the ${line} train to ${name}.` });
  return true;
}
