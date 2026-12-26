import { GOODS } from './config/goods';
import { RULES } from './config/rules';
import { beefRisk } from './crew/beef';
import { guardsOf, guardsStop } from './crew/muscle';
import { money } from './format';
import { meetFundraiser } from './fundraisers';
import { meetGoons } from './goons';
import { book } from './ledger';
import { say } from './log';
import { meetCops } from './police';
import { robberyRate } from './respect';
import { between, chance, pick } from './rng';
import { isEndless, room } from './selectors';
import { addToBag } from './trade';
import type { GameState } from './types';

/** What happens on arrival. Cops and goons never show up on the same ride. */
export function streetEvents(s: GameState) {
  if (meetCops(s) || meetGoons(s)) return;
  if (s.cash > 500 && !newInTown(s) && chance(s, RULES.mugChance * robberyRate(s) * beefRisk(s, guardsOf(s, 'you'), s.at))) getMugged(s);
  else if (room(s) > 0 && chance(s, RULES.findChance)) findBag(s);
  offerGear(s);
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

function findBag(s: GameState) {
  const cheapGoods = GOODS.slice(2);
  const g = pick(s, cheapGoods);
  const n = Math.min(room(s), between(s, 2, 9));
  addToBag(s, g.id, n, 0);
  say(s, `Found ${n} ${g.name.toLowerCase()} in a bag somebody ditched on the train.`, 'good');
  s.notices.push({ type: 'found', good: g.id, count: n });
}

function offerGear(s: GameState) {
  if (chance(s, RULES.coatChance)) {
    const price = between(s, 150, 300) + s.day * 25;
    if (s.cash >= price) s.pending.push({ type: 'coat', price });
  } else if (s.guns < RULES.maxGuns && chance(s, RULES.gunChance)) {
    const price = between(s, 300, 600);
    if (s.cash >= price && room(s) >= RULES.gunSpace) s.pending.push({ type: 'gun', price });
  }
}
