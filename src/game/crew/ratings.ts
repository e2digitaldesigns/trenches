import { RATINGS } from '../config/ratings';
import { between } from '../rng';
import type { GameState } from '../types';

/** A rating in the points every formula uses: 20 is 1 point, and 100 is 5. */
export const points = (rating: number) => rating / RATINGS.perPoint;

/** How much attention someone draws from the cops, from 1 to 5. The opposite of smart. */
export const carelessness = (smarts: number) => RATINGS.max / RATINGS.perPoint + 1 - points(smarts);

/** A new face's rating. */
export const rollRating = (s: GameState) => between(s, 1, 5) * RATINGS.perPoint;
