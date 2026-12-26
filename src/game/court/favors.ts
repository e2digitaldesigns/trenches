import { CAUSES, type Cause } from '../config/causes';
import { COURT } from '../config/court';
import { percent } from '../format';
import { say } from '../log';
import { chance } from '../rng';
import { consigliereAtHome } from '../sitDowns/trip';
import type { GameState } from '../types';
import { canSettle } from './courtCase';

type Office = keyof typeof COURT.favors;
const officeOf = ({ key }: Cause): Office => (key === 'mayor' ? 'mayor' : key.endsWith('Council') ? 'council' : 'alderman');

/** "Ray Ortiz for Alderman" is just Ray Ortiz on the phone. */
export const politician = ({ name }: Cause) => name.split(' for ')[0];

/** Everyone whose campaign you paid for, the most useful first. */
export const friends = (s: GameState): Cause[] =>
  CAUSES.filter(c => c.gift === 'campaign' && (s.town.backed?.[c.key] ?? 0) > 0).sort((a, b) => COURT.favors[officeOf(b)] - COURT.favors[officeOf(a)]);

/** The share of the fine they'd take off. */
export const favorWorth = (s: GameState, cause: Cause) => COURT.favors[officeOf(cause)] * (s.town.favors?.[cause.key]?.used ? COURT.usedWorth : 1);

/** Chance they take your money and don't help. Players only get a hint. */
export function backOutChance(s: GameState, { key }: Cause): number {
  const { backOut } = COURT;
  const favor = s.town.favors?.[key];
  const usual = favor?.used ? backOut.used : favor?.met && s.day - favor.on <= COURT.freshDays ? backOut.solid : backOut.shaky;
  return (usual + (s.stars >= COURT.hotFrom ? COURT.hot : 0)) * (favor?.owes ? COURT.owes : 1);
}

/** How solid they are, in the words you'd hear on the street. */
export function favorHint(s: GameState, cause: Cause): string {
  if (s.town.favors?.[cause.key]?.owes) return 'Let you down last time, and knows it.';
  const odds = backOutChance(s, cause);
  if (odds <= 0.15) return 'Owes you.';
  return odds < COURT.warnAt ? 'Should pick up the phone.' : 'Has been dodging your calls.';
}

/** A good adviser sees it coming. */
export const warned = (s: GameState, cause: Cause) => (consigliereAtHome(s)?.skill ?? 0) >= COURT.warnSkill && backOutChance(s, cause) >= COURT.warnAt;

/** One call each. Even politicians you've paid can go back on it. */
export function callFavor(s: GameState, key: string): boolean {
  const cause = friends(s).find(c => c.key === key);
  if (!cause || !s.courtCase || !canSettle(s) || s.courtCase.calls[key] !== undefined) return false;
  const name = politician(cause);
  const favor = s.town.favors?.[key] ?? { on: 0, met: false };
  const helps = !chance(s, backOutChance(s, cause));
  const off = helps ? favorWorth(s, cause) : 0;
  s.courtCase.calls[key] = off;
  s.town.favors = { ...s.town.favors, [key]: helps ? { ...favor, used: true, owes: false } : { ...favor, owes: true } };
  say(s, helps ? `${name} made a call, and ${percent(off)} came off your fine.` : `${name} took your donations and didn't lift a finger.`, helps ? 'good' : 'bad');
  return true;
}
