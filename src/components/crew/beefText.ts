import { beefExtra } from '../../game/crew/beef';
import { rangeText, wholePercent } from '../../game/format';
import { strengthRange } from '../../game/turf/guess';
import type { GameState, PlaceId } from '../../game/types';

/** How much riskier an old beef makes a borough, going by how strong you think the crew there is. */
export function beefText(s: GameState, place: PlaceId): string {
  const turf = s.turf[place];
  const range = turf && strengthRange(s, turf);
  if (turf && !range) return "so there's more chance";
  const risks = range ? range.map(theirs => beefExtra(s, place, theirs)) : [beefExtra(s, place)];
  return `so there's about ${rangeText([Math.min(...risks), Math.max(...risks)], wholePercent)} more chance`;
}
