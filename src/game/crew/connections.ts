import { CONNECTIONS, TIE_KINDS } from '../config/connections';
import { RATINGS } from '../config/ratings';
import { THEIR_RUNNERS } from '../config/talkers';
import { RIVALS } from '../config/turf';
import { chance, pick } from '../rng';
import type { Connected, GameState, PlaceId, Tie } from '../types';
import { rollRating } from './ratings';

type Dice = { rng: number };
type Person = Connected & { id: number; name: string };

/** Everyone who works for you. */
export const everyone = (s: GameState): Person[] => [...s.crew, ...s.drivers, ...s.muscle, ...s.lawyers, ...(s.consigliere ? [s.consigliere] : [])];
export const findPerson = (s: GameState, id: number) => everyone(s).find(p => p.id === id);

/** Your best-connected person. Nobody else's connections count on the street. */
export const bestConnected = (s: GameState): Person | undefined => everyone(s).sort((a, b) => b.connections - a.connections)[0];

/** How much further your money goes on the street, compared to having nobody. */
export const streetReach = (s: GameState) => 1 + CONNECTIONS.street * (bestConnected(s)?.connections ?? 0) / RATINGS.max;

/** Your people who know somebody in a crew. */
export const whoKnows = (s: GameState, place: PlaceId) => everyone(s).filter((p): p is Person & { knows: Tie } => p.knows?.place === place);

/** Everyone in another crew whose name you already know, so no two people share one. The oldest saves have no crews yet. */
export function namesTaken(s: GameState): string[] {
  const lookingForWork = [...s.candidates, ...s.driverCandidates, ...s.muscleCandidates, s.lawyerCandidate, s.consigliereCandidate];
  return [...everyone(s), ...lookingForWork].flatMap(p => p?.knows?.name ?? []).concat(Object.values(s.turf ?? {}).flatMap(t => t?.informant?.name ?? []));
}

/** Well-connected people are more likely to know somebody on the other side. */
export function rollTie(dice: Dice, connections: number, taken: readonly string[], home?: PlaceId): Tie | null {
  if (!chance(dice, CONNECTIONS.knows * connections / RATINGS.max)) return null;
  const crews = RIVALS.map(r => r.place);
  const nearby = chance(dice, CONNECTIONS.home) && home && crews.includes(home);
  const free = THEIR_RUNNERS.filter(name => !taken.includes(name));
  return { place: nearby ? home : pick(dice, crews), name: pick(dice, free.length ? free : THEIR_RUNNERS), how: pick(dice, TIE_KINDS) };
}

/** Who a new face knows. */
export function rollConnections(s: GameState, home?: PlaceId): Required<Connected> {
  const connections = rollRating(s);
  return { connections, knows: rollTie(s, connections, namesTaken(s), home) };
}

/** People from before this mattered get connections of their own, always the same ones. Lawyers keep the rating they had. */
export function fillConnections(s: GameState): GameState {
  const taken = namesTaken(s);
  const fill = <T extends { id: number; home?: PlaceId } & Partial<Connected>>(person: T): T => {
    if (person.knows !== undefined) return person;
    const dice = { rng: person.id * 7919 + 31 };
    const connections = person.connections ?? rollRating(dice);
    const knows = rollTie(dice, connections, taken, person.home);
    if (knows) taken.push(knows.name);
    return { ...person, connections, knows };
  };
  return {
    ...s, crew: s.crew.map(fill), candidates: s.candidates.map(fill), muscle: s.muscle.map(fill), muscleCandidates: s.muscleCandidates.map(fill),
    drivers: s.drivers.map(fill), driverCandidates: s.driverCandidates.map(fill), lawyers: s.lawyers.map(fill),
    lawyerCandidate: s.lawyerCandidate && fill(s.lawyerCandidate), consigliere: s.consigliere && fill(s.consigliere), consigliereCandidate: s.consigliereCandidate && fill(s.consigliereCandidate),
  };
}
