/** Lawyers, and what it costs to make an arrest disappear. */
export const LEGAL = {
  feePerSkill: 3000, feeSpread: 1000,
  /** Odds a lawyer gets someone off: base plus this much per point of skill. */
  winBase: 0.35, winPerSkill: 0.11, winLoyalty: 10, topOdds: 0.95,
  /** How many you can keep on retainer. */
  max: 3,
  /** Ethics at or under this will do the dirty work. At or over the other, judges trust them, and that helps in court. */
  dirtyUpTo: 40, cleanFrom: 80, cleanBonus: 0.08,
  /** What the best connected lawyer takes off bail, at 100 Connections. */
  bailOff: 0.1,
  /** Share of the money they get back that they keep, per point of skill. The best keep 10%. */
  cutPerSkill: 0.02,

  /** The dirty cop's price: a multiple of bail plus a share of what was seized. It climbs with every favor. */
  fixBail: 1.5, fixSeized: 0.5, fixPerFavor: 0.15, fixStars: 1, fixLoyalty: 10,
} as const;

/** Paying off a judge, and what happens when it comes out. */
export const DIRTY = {
  /** The judge's price: a share of bail, or a share of the fine when the case is yours. */
  judgeBail: 0.6, judgeFine: 0.5,
  /** Chance it comes out, and how much of that 100 Connections hides. */
  caught: 0.15, hides: 0.5,
  /** Getting caught puts this many stars on you, whatever you do next. */
  stars: 1,
  /** Sending another lawyer costs this many days of their pay. Taking the fall costs this many days of his own. */
  sendDays: 5, fallDays: 20,
  /** Chance he gives you up. */
  flips: { cutLoose: 0.5, lost: 0.2, fall: 0.15 },
} as const;

/** The kinds of lawyer there are. Only one so far. */
export const LAWYER_TYPES = { criminal: 'Criminal defense' } as const;

export const LAWYER_NAMES = ['Ms. Calloway', 'Mr. Pruitt', 'Ms. Okafor', 'Mr. Lindqvist', 'Ms. Delgado', 'Mr. Whitlock', 'Ms. Tran', 'Mr. Ferris'] as const;
