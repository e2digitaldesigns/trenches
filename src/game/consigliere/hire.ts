import { CONSIGLIERE as C, CONSIGLIERE_NAMES } from '../config/consigliere';
import { money } from '../format';
import { book, earned } from '../ledger';
import { say } from '../log';
import { between, pick } from '../rng';
import type { Consigliere, GameState } from '../types';
import { advise } from './advise';

export const cutShare = ({ skill }: Consigliere) => skill * C.cutPerSkill;

/** One adviser is available at a time. */
export function rollConsigliere(s: GameState) {
  s.consigliereCandidate = {
    id: s.nextRunnerId++,
    name: pick(s, CONSIGLIERE_NAMES.filter(name => name !== s.consigliere?.name)),
    skill: between(s, 1, 5),
  };
}

export function hireConsigliere(s: GameState): boolean {
  const adviser = s.consigliereCandidate;
  if (!adviser) return false;
  s.consigliere = adviser;
  s.consigliereCandidate = null;
  say(s, `${adviser.name} is your consigliere now, for ${Math.round(cutShare(adviser) * 100)}% of what you bring in.`, 'good');
  advise(s);
  return true;
}

export function fireConsigliere(s: GameState): boolean {
  if (!s.consigliere) return false;
  say(s, `You let ${s.consigliere.name} go.`);
  s.consigliere = null;
  s.tips = [];
  return true;
}

/** Takes their share of what you brought in since the last time. Slow days cost nothing. */
export function payConsigliere(s: GameState) {
  if (!s.consigliere) return;
  const cut = Math.min(s.cash + s.bank, Math.round(Math.max(0, earned(s.books.today)) * cutShare(s.consigliere)));
  if (!cut) return;
  const fromCash = Math.min(s.cash, cut);
  s.cash -= fromCash;
  s.bank -= cut - fromCash;
  book(s, 'consigliere', -cut);
  say(s, `${s.consigliere.name} took a ${money(cut)} cut.`);
}
