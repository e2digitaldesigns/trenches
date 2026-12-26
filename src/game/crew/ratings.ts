import { RATINGS } from '../config/ratings';
import { between } from '../rng';

/** A rating in the points every formula uses: 20 is 1 point, and 100 is 5. */
export const points = (rating: number) => rating / RATINGS.perPoint;

/** How much attention someone draws from the cops, from 1 to 5. The opposite of smart. */
export const carelessness = (smarts: number) => RATINGS.max / RATINGS.perPoint + 1 - points(smarts);

/** Multiplies a risk by how well someone keeps it together: 1.3 at 0, 1 at 50 and 0.7 at 100. */
export const steady = (rating: number) => 1 + RATINGS.swing * (1 - rating / 50);

/** A new face's rating. */
export const rollRating = (s: { rng: number }) => between(s, ...RATINGS.newFace);
