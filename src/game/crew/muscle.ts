import { MUSCLE, MUSCLE_NAMES } from '../config/muscle';
import { RATINGS } from '../config/ratings';
import { listNames, money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { between, chance, pick } from '../rng';
import type { GameState, Guard, GuardPost, MuscleCandidate, PlaceId } from '../types';
import { findDriver } from './drivers';
import { findRunner } from './members';
import { points, rollRating } from './ratings';
import { rollTalent } from './talent';

function newFace(s: GameState): MuscleCandidate {
  const taken = new Set([...s.muscle, ...s.muscleCandidates].map(m => m.name));
  const strength = rollRating(s);
  const talent = rollTalent(s, strength);
  return {
    id: s.nextRunnerId++,
    name: pick(s, MUSCLE_NAMES.filter(name => !taken.has(name))),
    strength,
    ...talent,
    wage: Math.round(points(strength) * MUSCLE.wagePerStrength * (MUSCLE.wageHothead + MUSCLE.wageCalm * talent.smarts / RATINGS.max)) + between(s, 0, MUSCLE.wageSpread),
  };
}

export function rollMuscle(s: GameState) {
  s.muscleCandidates = [];
  while (s.muscleCandidates.length < MUSCLE.candidates) s.muscleCandidates.push(newFace(s));
}

/** Room to guard yourself, every runner and every driver. */
export const muscleRoom = (s: GameState) => (s.crewRoom + s.drivers.length + 1) * MUSCLE.perPerson;
export const guardsOf = (s: GameState, who: GuardPost) => (who === null ? [] : s.muscle.filter(m => m.guards === who));
export const canGuard = (s: GameState, who: GuardPost) => who === null || guardsOf(s, who).length < MUSCLE.perPerson;

/** Where a guard is: wherever the person they're guarding is. A driver is all over town. */
export function guardPlace(s: GameState, { guards }: Guard): PlaceId | null {
  if (guards === 'you') return s.at;
  return guards === null ? null : findRunner(s, guards)?.post?.place ?? null;
}

/** How much of the usual trouble still gets through. */
export function exposure(s: GameState, who: GuardPost): number {
  return guardsOf(s, who).reduce((left, { strength }) => left * (1 - MUSCLE.stopBase - points(strength) * MUSCLE.stopPerStrength), 1);
}

/** What guards keep of the money they protect. Several guards split what the strongest would get, so it never tops 10%. */
export const muscleCut = (guards: readonly MuscleCandidate[], amount: number) =>
  Math.round(amount * MUSCLE.cutPerStrength * points(Math.max(0, ...guards.map(g => g.strength))));

/** Robbers left to stop or catch before the next point of strength, or 0 at the top. */
export const catchesLeft = ({ strength, catches = 0 }: Guard) => (strength >= RATINGS.max ? 0 : MUSCLE.catchesPerPoint - catches);

/** Credits guards for a robber they stopped or caught. Returns a few words on anyone who got stronger. */
export function buildMuscle(guards: readonly Guard[]): string {
  return guards.map(g => {
    if (g.strength >= RATINGS.max) return '';
    g.catches = (g.catches ?? 0) + 1;
    if (g.catches < MUSCLE.catchesPerPoint) return '';
    g.catches = 0;
    g.strength = Math.min(RATINGS.max, g.strength + RATINGS.perPoint);
    return ` ${g.name} got stronger: strength ${g.strength} of ${RATINGS.max}.`;
  }).join('');
}

/** Somebody tried to rob one of your people. Returns true if the guards stopped it, and pays them for it. */
export function guardsStop(s: GameState, target: GuardPost, amount: number): boolean {
  const who = target ?? 'you';
  const guards = guardsOf(s, who);
  if (!guards.length || chance(s, exposure(s, who))) return false;
  const cut = Math.min(s.cash, muscleCut(guards, amount));
  s.cash -= cut;
  book(s, 'muscle', -cut);
  const name = typeof who === 'number' ? crewName(s, who) : 'you';
  const line = `${listNames(guards.map(g => g.name))} stopped somebody from robbing ${name} and saved ${money(amount)}. Their cut was ${money(cut)}.${buildMuscle(guards)}`;
  s.notices.push({ type: 'protected', line });
  say(s, line, 'good');
  return true;
}

/** A runner's or driver's name. */
export const crewName = (s: GameState, id: number) => (findRunner(s, id) ?? findDriver(s, id))?.name;

export const strongest = (s: GameState): Guard | undefined => [...s.muscle].sort((a, b) => b.strength - a.strength)[0];

export function hireMuscle(s: GameState, id: number): boolean {
  const candidate = s.muscleCandidates.find(m => m.id === id);
  if (!candidate || s.muscle.length >= muscleRoom(s)) return false;
  s.muscleCandidates = s.muscleCandidates.filter(m => m.id !== id);
  s.muscle.push({ ...candidate, guards: null });
  say(s, `${candidate.name} is your muscle now, for ${money(candidate.wage)} a day.`, 'good');
  return true;
}

export function fireMuscle(s: GameState, id: number): boolean {
  const guard = s.muscle.find(m => m.id === id);
  if (!guard) return false;
  s.muscle = s.muscle.filter(m => m !== guard);
  say(s, `You let ${guard.name} go.`);
  return true;
}

/** Puts a guard on someone, or on nobody. */
export function setGuard(s: GameState, id: number, who: GuardPost): boolean {
  const guard = s.muscle.find(m => m.id === id);
  if (!guard || guard.guards === who || !canGuard(s, who) || (typeof who === 'number' && !crewName(s, who))) return false;
  guard.guards = who;
  return true;
}
