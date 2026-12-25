import { RULES } from './config/rules';
import { STU } from './config/stu';
import { isEndless } from './selectors';
import type { GameState } from './types';

export const newStu = (): GameState['stu'] => ({ trust: STU.start, borrowedOn: 0 });

export function changeStu(s: GameState, by: number) {
  if (isEndless(s)) s.stu.trust = Math.max(0, Math.min(100, s.stu.trust + by));
}

const good = (s: GameState) => isEndless(s) && s.stu.trust >= STU.goodAt;
const angry = (s: GameState) => isEndless(s) && s.stu.trust < STU.angryAt;

export const stuMood = (s: GameState) => (good(s) ? 'thinks you\u2019re a good customer' : angry(s) ? 'is angry with you' : 'is watching you');
/** Interest a day on what you owe him. */
export const debtRate = (s: GameState) => (good(s) ? STU.goodRate : RULES.debtRate);
/** The most he'll let you owe. */
export const debtLimit = (s: GameState) => Math.round(RULES.debtLimit * (good(s) ? STU.goodLimit : angry(s) ? STU.angryLimit : 1));
/** How much likelier his goons are to come looking. */
export const goonMood = (s: GameState) => (good(s) ? STU.goodGoons : angry(s) ? STU.angryGoons : 1);
