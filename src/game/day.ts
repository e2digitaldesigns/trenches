import { MODES } from './config/modes';
import { RULES } from './config/rules';
import { workDay } from './crew/workDay';
import { estateDay } from './estate/estateDay';
import { meetGoons } from './goons';
import { say } from './log';
import { rollPrices } from './market';
import { emptyReport } from './newGame';
import { endPerks } from './perks';
import { fadeRespect } from './respect';
import { supplyDay } from './suppliers/supplyDay';
import { streetEvents } from './streetEvents';
import type { GameState } from './types';

interface DayPlan {
  /** What you did with the day, for the log. */
  news: string;
  /** Runner who isn't working today. */
  idleRunner?: number;
  /** In the office, you stay out of trouble. Only the shark's goons know where to look. */
  inOffice?: boolean;
}

/** Moves time forward one day. */
export function passDay(s: GameState, { news, idleRunner, inOffice = false }: DayPlan) {
  s.day++;
  s.report = emptyReport();
  s.debt = Math.min(RULES.debtMax, Math.round(s.debt * (1 + RULES.debtRate)));
  s.bank = Math.round(s.bank * (1 + MODES[s.days].bankRate));
  say(s, news);
  rollPrices(s);
  endPerks(s);
  fadeRespect(s);
  workDay(s, idleRunner);
  supplyDay(s);
  if (s.over) return;
  estateDay(s, inOffice);
  if (inOffice) meetGoons(s);
  else streetEvents(s);
}
