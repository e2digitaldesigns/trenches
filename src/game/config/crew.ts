import type { GoodId, PlaceId } from '../types';

/** Balance numbers for the crew stage. */
export const CREW = {
  startRoom: 3, maxRoom: 6, roomPrices: [100000, 250000, 500000],
  candidates: 3, newFacesEvery: 5,

  /** Their percentage of what they sell: base plus this much per point of skill. */
  shareBase: 0.075, sharePerSkill: 0.025, raise: 0.02, shareMax: 0.4,
  /** The most a runner has on them at any one time, whatever they sell. */
  carry: 10,
  /** Reputation, from 0 to 5. A point is worth this much in sales, and robbers pick on the ones without any. */
  repStart: 3, repMax: 5, repSales: 0.05, repRobbed: [2, 1.6, 1.3, 1, 0.7, 0.4],
  skillBase: 0.5, skillStep: 0.2,
  daySpread: 0.6, badDay: 0.12, badDayLoss: [0.2, 0.6],

  /** Below this, a runner may start skimming. */
  honestAt: 60,
  /** Below this, it shows. */
  looksUnhappy: 40,
  /** Averaging under this share of the goal over this many days looks bad. */
  trendDays: 4, trendShare: 0.7,
  /** How fast stealing gets more likely as loyalty drops. 100% of days at honestAt minus this. */
  skimRange: 60, skimShare: [0.4, 0.8],
  quitsBelow: 15, quitChance: 0.1,
  robbed: 0.02, robbedLoss: [0.2, 0.6],
  arrestPerHeat: 0.004, arrestPerStar: 0.002, seized: 0.5,
  bailPerSkill: 8000, bailPerDay: 100,

  loyalty: { low: 20, high: 90, raise: 15, bail: 10, insulted: -10, forgiven: 20, example: 10, driftDown: -1, driftUp: 1 },
  recovered: 0.5,
  /** Roughing up a thief: days nobody steals from you, and stars it costs. */
  roughUp: { scaredDays: 14, stars: 2 },

  /** What it takes to run the street. Good days are all you can see for yourself. A consigliere checks the rest. */
  lieutenantBar: { goodDays: 10, noArrestFor: 10, loyalty: 60, nerve: 50 },
  lieutenantCut: 0.6, lieutenantBonus: 0.04, lieutenantSkimCut: 0.5,
  reportsKept: 7,
} as const;

interface Corner {
  /** How much a runner makes here, compared to normal. */
  take: number;
  /** How likely a runner is to get arrested here, compared to normal. */
  heat: number;
}

export const CORNERS: Record<PlaceId, Corner> = {
  bronx: { take: 1, heat: 1 },
  harlem: { take: 0.95, heat: 0.8 },
  park: { take: 0.8, heat: 0.5 },
  midtown: { take: 1.3, heat: 1.7 },
  brooklyn: { take: 1, heat: 0.9 },
  coney: { take: 1.1, heat: 1.2 },
};

/** How much an average corner sells in a day. */
export const SELLS: Record<GoodId, number> = { coke: 10, heroin: 17, acid: 35, weed: 75, speed: 135, ludes: 200 };

export const NAMES = [
  'Ace', 'Birdie', 'Dee', 'Echo', 'Fitz', 'Gil', 'Hutch', 'Izzy', 'Joss', 'Keys', 'Lou', 'Moe',
  'Nix', 'Otis', 'Penny', 'Quinn', 'Red', 'Sunny', 'Tick', 'Vic', 'Wes', 'Yaz', 'Zip', 'Cricket',
] as const;
