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

/** Room for one guard per runner, plus one for you. */
export const muscleRoom = (s: GameState) => s.crewRoom + 1;
export const guardOf = (s: GameState, who: GuardPost) => (who === null ? undefined : s.muscle.find(m => m.guards === who));

/** How much of the usual trouble still gets through. */
export function exposure(s: GameState, who: GuardPost): number {
  const guard = guardOf(s, who);
  return guard ? 1 - MUSCLE.stopBase - guard.strength * MUSCLE.stopPerStrength : 1;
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

/** Puts a guard on someone. Each person gets one guard, so the old one is free again. */
export function setGuard(s: GameState, id: number, who: GuardPost): boolean {
  const guard = s.muscle.find(m => m.id === id);
  if (!guard || guard.guards === who || (typeof who === 'number' && !findRunner(s, who))) return false;
  const before = guardOf(s, who);
  if (before) before.guards = null;
  guard.guards = who;
  return true;
}
