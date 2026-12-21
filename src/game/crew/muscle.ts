import { MUSCLE, MUSCLE_NAMES } from '../config/muscle';
import { money } from '../format';
import { say } from '../log';
import { between, pick } from '../rng';
import type { GameState, Guard, GuardPost, MuscleCandidate } from '../types';
import { findRunner } from './members';

function newFace(s: GameState): MuscleCandidate {
  const taken = new Set([...s.muscle, ...s.muscleCandidates].map(m => m.name));
  const strength = between(s, 1, 5);
  return {
    id: s.nextRunnerId++,
    name: pick(s, MUSCLE_NAMES.filter(name => !taken.has(name))),
    strength,
    wage: strength * MUSCLE.wagePerStrength + between(s, 0, MUSCLE.wageSpread),
  };
}

export function rollMuscle(s: GameState) {
  s.muscleCandidates = [];
  while (s.muscleCandidates.length < MUSCLE.candidates) s.muscleCandidates.push(newFace(s));
}

/** Room to guard yourself and every runner. */
export const muscleRoom = (s: GameState) => (s.crewRoom + 1) * MUSCLE.perPerson;
export const guardsOf = (s: GameState, who: GuardPost) => (who === null ? [] : s.muscle.filter(m => m.guards === who));
export const canGuard = (s: GameState, who: GuardPost) => who === null || guardsOf(s, who).length < MUSCLE.perPerson;

/** How much of the usual trouble still gets through. */
export function exposure(s: GameState, who: GuardPost): number {
  return guardsOf(s, who).reduce((left, { strength }) => left * (1 - MUSCLE.stopBase - strength * MUSCLE.stopPerStrength), 1);
}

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
  if (!guard || guard.guards === who || !canGuard(s, who) || (typeof who === 'number' && !findRunner(s, who))) return false;
  guard.guards = who;
  return true;
}
