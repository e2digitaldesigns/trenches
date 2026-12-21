import type { LotType, Push, Rent } from '../types';

/** The tax agent, and how the meter moves. It runs from 0 to 100. */
export const IRS = {
  agent: 'Agent Doyle',
  /** How suspicious cleaned money looks, by how hard the business is pushed and what it is. */
  risk: { low: 0.3, normal: 1, high: 3 } satisfies Record<Push, number>,
  attention: { laundromat: 0.9, nightclub: 1.4, apartments: 0.6, builder: 1 } satisfies Record<LotType, number>,
  // Each day: up by suspicion x climbs, down by cools plus a share of where it is.
  climbs: 2.5, cools: 1.5, forgets: 0.03,
  /** A consigliere tidies the books a little per point of skill. */
  tidiesPerSkill: 0.04,

  /** She says hello here, and can audit you past the second number. */
  meetsAt: 25, auditsAt: 40,
  /** Chance of an audit a day, per point past auditsAt. */
  auditPerPoint: 0.002, gap: 10,

  /** What you owe: a share of your clean money that grows with the meter, plus a share of the building. */
  owedBase: 0.03, owedPerPoint: 0.0012, owedBuilding: 0.1,
  paidCools: 30,
  lawyerBase: 0.3, lawyerPerSkill: 0.1, lawyerCools: 20, lawyerLost: 1.5,
  shredOdds: 0.5, shredCools: 40, shredHeats: 15,
  surrenderCools: 50, bribeHeats: 25,
} as const;

export const FIRE = {
  /** Chance a day that one of your buildings burns, once you have this many. */
  chance: 0.012, needs: 3,
  repair: 0.25, daysClosed: 3,
  /** A burned building sells for this share of what you paid. */
  ruin: 0.4,
  /** Owning a construction company takes this much off repairs. */
  builderHelps: 0.5,
} as const;

/** The other developer. Made up, like everyone here. */
export const RIVAL = {
  name: 'Harlan Voss', short: 'Voss',
  buys: 0.12, most: 8,
  /** What he charges for a building, compared to the usual price. */
  asks: 1.6,
  offerChance: 0.03, pays: 1.4,
  leanBase: 0.3, leanPerStrength: 0.11, leanStar: 0.6, leanGap: 5,
} as const;

export const RENTS: Record<Rent, { label: string; rent: number; mood: number }> = {
  low: { label: 'Cheap', rent: 0.7, mood: 90 },
  fair: { label: 'Fair', rent: 1, mood: 60 },
  high: { label: 'Squeeze', rent: 1.5, mood: 0 },
};
export const RENT_ORDER: readonly Rent[] = ['low', 'fair', 'high'];

/** Tenants' mood runs from 0 to 100. */
export const TENANTS = {
  startMood: 60, drift: 3,
  strikesBelow: 25, strikeChance: 0.2, strikeDays: 6,
  /** Meeting their demands costs this many days of rent. */
  demandDays: 5, demandMood: 70, waitMood: 40, forceMood: 10,
  /** What the neighborhood thinks of you. It counts later. */
  goodwill: { demands: 10, wait: -3, force: -12, perDay: { low: 0.3, fair: 0, high: -0.5 } satisfies Record<Rent, number> },
} as const;

export const CONTROL = {
  /** Buildings you need in a neighborhood to run it. */
  needs: 3,
  rent: 1.2, robberies: 0.3, arrests: 0.5, cops: 0.5,
} as const;
