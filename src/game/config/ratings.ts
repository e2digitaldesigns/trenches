/** How people are rated. Every rating runs from 1 to 100. */
export const RATINGS = {
  max: 100,
  /** The formulas count in points from 1 to 5. This much of a rating makes one point. */
  perPoint: 20,
} as const;
