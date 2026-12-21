/** Lawyers, and what it costs to make an arrest disappear. */
export const LEGAL = {
  feePerSkill: 3000, feeSpread: 1000,
  /** Odds a lawyer gets someone off: base plus this much per point of skill. */
  winBase: 0.35, winPerSkill: 0.11, winLoyalty: 10,
  /** Share of the money they get back that they keep, per point of skill. The best keep 10%. */
  cutPerSkill: 0.02,

  /** The dirty cop's price: a multiple of bail plus a share of what was seized. It climbs with every favor. */
  fixBail: 1.5, fixSeized: 0.5, fixPerFavor: 0.15, fixStars: 1, fixLoyalty: 10,
} as const;

export const LAWYER_NAMES = ['Ms. Calloway', 'Mr. Pruitt', 'Ms. Okafor', 'Mr. Lindqvist', 'Ms. Delgado', 'Mr. Whitlock', 'Ms. Tran', 'Mr. Ferris'] as const;
