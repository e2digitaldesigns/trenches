/** Balance numbers for your top adviser. */
export const CONSIGLIERE = {
  /** Share of what you bring in, per point of skill. The best take 20%. */
  cutPerSkill: 0.04,
  /** Odds that a piece of advice is good: 59% at skill 1, up to 95% at skill 5. */
  rightBase: 0.5, rightPerSkill: 0.09,
  /** Days on the job before they get a point better, up to 5. Better advisers take a bigger cut. */
  learnDays: 30,
  /** Only suggests changes that beat what you have by this much. */
  worthwhile: 1.15,
  /** Warns you when the crew has less than this many days of product. */
  stockDays: 4,
} as const;

export const CONSIGLIERE_NAMES = ['Mr. Feldman', 'Nonna Carmela', 'Old Man Reyes', 'Ms. Baptiste', 'Uncle Teo', 'Mrs. Kowalski', 'Mr. Osei', 'Aunt Lucille'] as const;
