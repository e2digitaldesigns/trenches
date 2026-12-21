import { MODES } from './config/modes';
import { RULES } from './config/rules';
import { workDay } from './crew/workDay';
import { say } from './log';
import { rollPrices } from './market';
import { fadeRespect } from './respect';
import { streetEvents } from './streetEvents';
import type { GameState } from './types';

/** Moves time forward one day. The news line says what you did with it. */
export function passDay(s: GameState, news: string, idleRunner?: number) {
  s.day++;
  s.debt = Math.min(RULES.debtMax, Math.round(s.debt * (1 + RULES.debtRate)));
  s.bank = Math.round(s.bank * (1 + MODES[s.days].bankRate));
  say(s, news);
  rollPrices(s);
  fadeRespect(s);
  workDay(s, idleRunner);
  streetEvents(s);
}
