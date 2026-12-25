/** Pay-what-you-want donations. Endless games only. */
export const GIFTS = {
  /** Paying less than they ask gets you less than your money's worth: half the ask gets about 40% of the effect. */
  under: 1.3,
  /** Paying more helps, less and less, and never more than this many times the full effect. */
  over: 0.6, most: 2,
} as const;
