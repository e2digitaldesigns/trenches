/** Balance numbers for sending your consigliere to talk to someone. */
export const SIT_DOWN = {
  /** Days he's gone, days he then has to stay home, and days before someone who said no will see him again. */
  away: 2, rest: 5, refused: 7,
  /** Going after the people he's sitting with ends the talks, and they stay angry this long. */
  betrayed: 30,

  /** Chance it works: 40% at skill 20, up to 80% at skill 100. */
  base: 0.3, perSkill: 0.1, worst: 0.1, best: 0.9,
  /** Rival bosses. Strength counts for up to this much either way, reached at none or twice of theirs. */
  strength: 0.15, warred: -0.1, stubborn: -0.1,
  /** Suppliers. */
  goodCustomer: 0.15, lateCustomer: -0.15, atWar: -0.1,
  /** When it doesn't work, how often they make a counteroffer instead of saying no. */
  halfway: 1 / 3,

  /** He thinks they'll take it from here, and wouldn't go below this. */
  likely: 0.65, unlikely: 0.4,
} as const;

export type Ask = 'peace' | 'cut' | 'split' | 'join' | 'price' | 'time' | 'chance';

/** What he brings back if they say yes, and if they only meet him halfway. */
export const TERMS = {
  /** Share of the usual price of peace with a boss. */
  bossPeace: { full: 0.5, half: 0.75 },
  /** Peace with a supplier, compared with what leaving the deal would have cost. Never less, or a war would be the cheap way out. */
  supplierPeace: { full: 1, half: 1.25 },
  /** Taken off a boss's cut. */
  cut: { full: 0.5, half: 0.25, days: 30 },
  /** Taken off the price to bring a crew in. */
  join: { full: 0.25, half: 0.1, days: 10 },
  /** Taken off everything you order. */
  price: { full: 0.1, half: 0.05, days: 30 },
  /** Extra days to buy what you promised. */
  time: { full: 10, half: 5 },
  /** Share of the wait that goes away. */
  chance: { full: 1, half: 0.5 },
} as const;
