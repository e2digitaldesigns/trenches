/** What working in the borough they grew up in does for someone. */
export const HOME = {
  /** Runners sell more, and get robbed and arrested less. */
  sales: 1.1, robbed: 0.75, arrests: 0.85,
  /** Drivers get robbed and pulled over less. */
  driving: 0.75,
  /** Muscle gets respect on the block: this much more strength. */
  strength: 10,
} as const;

/** Old beefs make a borough riskier for someone, unless you're too strong to mess with. */
export const BEEF = {
  /** How many new faces have one. */
  chance: 0.25,
  /** Extra risk by how strong you are there, as a multiple of the local crew. It slides between these. */
  extra: [{ ratio: 0.5, risk: 0.5 }, { ratio: 1, risk: 0.25 }, { ratio: 2, risk: 0.05 }],
  /** Guards posted in the borough count for this much more per point of strength. */
  perGuardThere: 4,
} as const;
