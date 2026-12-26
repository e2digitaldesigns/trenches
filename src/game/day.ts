import { MODES } from './config/modes';
import { RULES } from './config/rules';
import { advise } from './consigliere/advise';
import { payConsigliere } from './consigliere/hire';
import { caseDay } from './court/courtCase';
import { workDay } from './crew/workDay';
import { estateDay } from './estate/estateDay';
import { estateTrouble } from './estate/trouble';
import { meetGoons } from './goons';
import { book, closeBooks } from './ledger';
import { say } from './log';
import { rollPrices } from './market';
import { emptyReport } from './newGame';
import { endPerks } from './perks';
import { fadeRespect } from './respect';
import { ruskDay } from './rusk/ruskDay';
import { ratDay } from './town/rat';
import { wrongedDay } from './town/wronged';
import { bodegaDay } from './town/bodegas';
import { turfDay } from './turf/turfDay';
import { sitDownDay } from './sitDowns/sitDown';
import { debtRate } from './stu';
import { supplyDay } from './suppliers/supplyDay';
import { streetEvents } from './streetEvents';
import { managersDay } from './wall/managers';
import { wallDay } from './wall/wallDay';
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
  if (inOffice) s.at = 'bronx'; // that's where the office is
  s.report = emptyReport();
  const owed = s.debt;
  s.debt = Math.min(RULES.debtMax, Math.round(s.debt * (1 + debtRate(s))));
  book(s, 'interest', owed - s.debt);
  s.bank = Math.round(s.bank * (1 + MODES[s.days].bankRate));
  say(s, news);
  rollPrices(s);
  endPerks(s);
  fadeRespect(s);
  workDay(s, idleRunner);
  turfDay(s);
  ruskDay(s);
  bodegaDay(s);
  ratDay(s);
  wrongedDay(s);
  caseDay(s);
  supplyDay(s);
  if (s.over) return;
  sitDownDay(s);
  managersDay(s);
  estateDay(s, inOffice);
  payConsigliere(s);
  closeBooks(s);
  estateTrouble(s);
  wallDay(s);
  if (inOffice) meetGoons(s);
  else streetEvents(s);
  advise(s, inOffice);
}
