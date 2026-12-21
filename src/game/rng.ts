import type { GameState } from './types';

type HasRng = Pick<GameState, 'rng'>;

/** Next number from 0 up to 1 (mulberry32). Its state lives in the game state, so runs can be replayed. */
export function roll(s: HasRng): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Whole number from low to high, both included. */
export const between = (s: HasRng, low: number, high: number) => Math.floor(low + roll(s) * (high - low + 1));

/** Any number from low to high, such as a share. */
export const spread = (s: HasRng, [low, high]: readonly [number, number]) => low + roll(s) * (high - low);

export const chance = (s: HasRng, p: number) => roll(s) < p;

export const pick = <T>(s: HasRng, list: readonly T[]): T => list[between(s, 0, list.length - 1)];

export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
