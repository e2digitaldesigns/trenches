import { RULES } from './config/rules';
import { beefRisk } from './crew/beef';
import { guardsOf, guardsStop } from './crew/muscle';
import { money } from './format';
import { findBag } from './foundBag';
import { meetFundraiser } from './fundraisers';
import { meetGoons } from './goons';
import { book } from './ledger';
import { say } from './log';
import { meetCops } from './police';
import { robberyRate } from './respect';
import { between, chance } from './rng';
import { isEndless, room } from './selectors';
import type { GameState } from './types';

/** What happens on arrival. Cops and goons never show up on the same ride. */
export function streetEvents(s: GameState) {
  if (meetCops(s) || meetGoons(s)) return;
  let bagRoom = 0;
  if (s.cash > 500 && !newInTown(s) && chance(s, RULES.mugChance * robberyRate(s) * beefRisk(s, guardsOf(s, 'you'), s.at))) getMugged(s);
  else if (room(s) > 0 && chance(s, RULES.findChance)) bagRoom = findBag(s);
  offerGear(s, bagRoom);
  meetFundraiser(s);
}

/** Muggers leave a new face alone for the first few days of an endless game. */
const newInTown = (s: GameState) => isEndless(s) && s.day <= RULES.safeDays;

function getMugged(s: GameState) {
  const lost = Math.round((s.cash * between(s, 10, 30)) / 100);
  if (guardsStop(s, 'you', lost)) return;
  if (isEndless(s)) {
    s.pending.push({ type: 'mugging', demand: lost });
    return;
  }
  s.cash -= lost;
  book(s, 'stolen', -lost);
  say(s, `You got mugged on the platform and lost ${money(lost)}.`, 'bad');
  s.notices.push({ type: 'mugged', lost });
}

/** A gun has to fit even if you take the bag you just found. */
function offerGear(s: GameState, bagRoom: number) {
  if (chance(s, RULES.coatChance)) {
    const price = between(s, 150, 300) + s.day * 25;
    if (s.cash >= price) s.pending.push({ type: 'coat', price });
  } else if (s.guns < RULES.maxGuns && chance(s, RULES.gunChance)) {
    const price = between(s, 300, 600);
    if (s.cash >= price && room(s) - bagRoom >= RULES.gunSpace) s.pending.push({ type: 'gun', price });
  }
}
