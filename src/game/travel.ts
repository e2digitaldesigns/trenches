import { MODES } from './config/modes';
import { RULES } from './config/rules';
import { say } from './log';
import { rollPrices } from './market';
import { isLastDay, place } from './selectors';
import { streetEvents } from './streetEvents';
import type { GameState, PlaceId } from './types';

/** Rides the train to another neighborhood, which takes a day. */
export function travel(s: GameState, to: PlaceId): boolean {
  if (to === s.at || isLastDay(s)) return false;
  s.day++;
  s.at = to;
  s.debt = Math.min(RULES.debtMax, Math.round(s.debt * (1 + RULES.debtRate)));
  s.bank = Math.round(s.bank * (1 + MODES[s.days].bankRate));
  say(s, `Took the ${place(s).line} train to ${place(s).name}.`);
  rollPrices(s);
  streetEvents(s);
  return true;
}
