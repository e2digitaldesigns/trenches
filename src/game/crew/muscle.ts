import { HOME } from '../config/home';
import { MUSCLE, MUSCLE_NAMES } from '../config/muscle';
import { RATINGS } from '../config/ratings';
import { RULES } from '../config/rules';
import { listNames, money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { between, chance, pick } from '../rng';
import type { GameState, Guard, GuardPost, MuscleCandidate, PlaceId } from '../types';
import { rollConnections } from './connections';
import { findDriver } from './drivers';
import { grown, worthTelling } from './growth';
import { findRunner } from './members';
import { points, rollRating, steady } from './ratings';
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
    ...rollConnections(s, talent.home),
    wage: Math.round(points(strength) * MUSCLE.wagePerStrength * (MUSCLE.wageHothead + MUSCLE.wageCalm * talent.smarts / RATINGS.max)) + between(s, 0, MUSCLE.wageSpread),
  };
}

export function rollMuscle(s: GameState) {
  s.muscleCandidates = [];
  while (s.muscleCandidates.length < MUSCLE.candidates) s.muscleCandidates.push(newFace(s));
}

/** Room to guard yourself, every runner and every driver. */
export const muscleRoom = (s: GameState) => (s.crewRoom + s.drivers.length + 1) * MUSCLE.perPerson;
/** Out fighting another crew, finding somebody to talk to or watching an informant, so they can't do anything else. */
export const isAway = (s: GameState, { awayUntil = 0, watching }: Guard) => !!watching || awayUntil > s.day;
export const guardsAround = (s: GameState) => s.muscle.filter(m => !isAway(s, m));
/** Everyone who guards someone, even if they're out right now. */
export const assignedTo = (s: GameState, who: GuardPost) => (who === null ? [] : s.muscle.filter(m => m.guards === who));
/** Who's actually there to stop trouble. */
export const guardsOf = (s: GameState, who: GuardPost) => assignedTo(s, who).filter(m => !isAway(s, m));
export const canGuard = (s: GameState, who: GuardPost) => who === null || assignedTo(s, who).length < MUSCLE.perPerson;

/** Where a guard is: wherever the person they're guarding is. A driver is all over town. */
export function guardPlace(s: GameState, guard: Guard): PlaceId | null {
  if (isAway(s, guard)) return null;
  const { guards } = guard;
  if (guards === 'you') return s.at;
  return guards === null ? null : findRunner(s, guards)?.post?.place ?? null;
}

/** People know them where they grew up, and that counts in a fight. */
export const strengthAt = ({ strength, home }: MuscleCandidate, place: PlaceId | null) => (home === place ? Math.min(RATINGS.max, strength + HOME.strength) : strength);

/** The share of trouble one guard stops in a place. */
export const stopShare = (g: Guard, place: PlaceId | null) => MUSCLE.stopBase + points(strengthAt(g, place)) * MUSCLE.stopPerStrength;

interface Trouble {
  /** Where it's happening, if that isn't where the guards usually are. */
  place?: PlaceId | null;
  /** A whole crew showed up, so nerve matters. */
  outnumbered?: boolean;
}

/** How much of the usual trouble still gets through. */
export function exposure(s: GameState, who: GuardPost, { place, outnumbered = false }: Trouble = {}): number {
  return guardsOf(s, who).reduce((left, g) => {
    const stops = stopShare(g, place ?? guardPlace(s, g));
    return left * (1 - Math.min(MUSCLE.mostStopped, outnumbered ? stops / steady(g.nerve) : stops));
  }, 1);
}

/** What guards keep of the money they protect. Several guards split what the strongest would get, so it never tops 10%. */
export const muscleCut = (guards: readonly MuscleCandidate[], amount: number) =>
  Math.round(amount * MUSCLE.cutPerStrength * points(Math.max(0, ...guards.map(g => g.strength))));

/** Makes guards stronger for a robber they stopped or caught, up to their potential. Returns a few words on it. */
export function buildMuscle(guards: readonly Guard[]): string {
  return guards.map(g => {
    const before = g.strength;
    g.strength = grown(before, g, RATINGS.growth.muscle);
    return worthTelling(before, g.strength) ? ` ${g.name} got stronger: strength ${g.strength} of ${RATINGS.max}.` : '';
  }).join('');
}

/** How calm a group of guards keeps things. Hotheads bring the cops. */
export const calmOf = (guards: readonly Guard[]) => (guards.length ? guards.reduce((sum, g) => sum + g.smarts, 0) / guards.length : 50);

/** They won the fight, but somebody may have called the cops. */
function tooLoud(s: GameState, guards: readonly Guard[]): string {
  if (!chance(s, MUSCLE.loud * (1 - calmOf(guards) / RATINGS.max)) || s.stars >= RULES.maxStars) return '';
  s.stars++;
  return ' They made a scene doing it, and the cops noticed.';
}

/** Somebody tried to rob one of your people. Returns true if the guards stopped it, and pays them for it. */
export function guardsStop(s: GameState, target: GuardPost, amount: number, trouble: Trouble = {}): boolean {
  const who = target ?? 'you';
  const guards = guardsOf(s, who);
  if (!guards.length || chance(s, exposure(s, who, trouble))) return false;
  const cut = Math.min(s.cash, muscleCut(guards, amount));
  s.cash -= cut;
  book(s, 'muscle', -cut);
  const name = typeof who === 'number' ? crewName(s, who) : 'you';
  const line = `${listNames(guards.map(g => g.name))} stopped somebody from robbing ${name} and saved ${money(amount)}. Their cut was ${money(cut)}.${buildMuscle(guards)}${tooLoud(s, guards)}`;
  s.notices.push({ type: 'protected', line });
  say(s, line, 'good');
  return true;
}

/** A runner's or driver's name. */
export const crewName = (s: GameState, id: number) => (findRunner(s, id) ?? findDriver(s, id))?.name;

export const strongest = (s: GameState): Guard | undefined => guardsAround(s).sort((a, b) => b.strength - a.strength)[0];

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

/** Puts a guard on someone, or on nobody. If they were watching an informant, they aren't anymore. */
export function setGuard(s: GameState, id: number, who: GuardPost): boolean {
  const guard = s.muscle.find(m => m.id === id);
  if (!guard || (guard.guards === who && !guard.watching) || !canGuard(s, who) || (typeof who === 'number' && !crewName(s, who))) return false;
  guard.guards = who;
  delete guard.watching;
  return true;
}
