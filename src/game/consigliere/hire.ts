import { CONSIGLIERE as C, CONSIGLIERE_NAMES } from '../config/consigliere';
import { RATINGS } from '../config/ratings';
import { rollConnections } from '../crew/connections';
import { points, rollRating } from '../crew/ratings';
import { money } from '../format';
import { book, earned } from '../ledger';
import { say } from '../log';
import { pick } from '../rng';
import { comeHome } from '../sitDowns/trip';
import type { Consigliere, GameState } from '../types';
import { advise } from './advise';

export const cutShare = ({ skill }: Consigliere) => points(skill) * C.cutPerSkill;

/** One adviser is available at a time. */
export function rollConsigliere(s: GameState) {
  s.consigliereCandidate = {
    id: s.nextRunnerId++,
    name: pick(s, CONSIGLIERE_NAMES.filter(name => name !== s.consigliere?.name)),
    skill: rollRating(s),
    ...rollConnections(s),
  };
}

export function hireConsigliere(s: GameState): boolean {
  const adviser = s.consigliereCandidate;
  if (!adviser) return false;
  if (s.sitDowns.away) comeHome(s);
  s.consigliere = { ...adviser, since: s.day };
  s.consigliereCandidate = null;
  s.raised = {};
  say(s, `${adviser.name} is your consigliere now, for ${Math.round(cutShare(adviser) * 100)}% of what you bring in.`, 'good');
  advise(s);
  return true;
}

export function fireConsigliere(s: GameState): boolean {
  if (!s.consigliere) return false;
  say(s, `You let ${s.consigliere.name} go.`);
  s.consigliere = null;
  if (s.sitDowns.away) comeHome(s);
  s.tips = [];
  return true;
}

/** Time on the job makes an adviser better at it. */
function learn(s: GameState) {
  const c = s.consigliere!;
  const since = c.since ?? s.day;
  if (c.since === undefined) c.since = s.day;
  if (c.skill >= RATINGS.max || s.day - since < C.learnDays) return;
  c.skill = Math.min(RATINGS.max, c.skill + RATINGS.perPoint);
  c.since = s.day;
  say(s, `${c.name} knows the city better now. Skill ${c.skill} of ${RATINGS.max}: more advice, more often right, and a ${Math.round(cutShare(c) * 100)}% cut.`, 'good');
}

/** Takes their share of what you brought in since the last time. Slow days cost nothing. */
export function payConsigliere(s: GameState) {
  if (!s.consigliere) return;
  learn(s);
  const cut = Math.min(s.cash + s.bank, Math.round(Math.max(0, earned(s.books.today)) * cutShare(s.consigliere)));
  if (!cut) return;
  const fromCash = Math.min(s.cash, cut);
  s.cash -= fromCash;
  s.bank -= cut - fromCash;
  book(s, 'consigliere', -cut);
  say(s, `${s.consigliere.name} took a ${money(cut)} cut.`);
}
