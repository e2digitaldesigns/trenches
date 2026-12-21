import type { GoodId, PlaceId } from '../types';

/** Balance numbers for the crew stage. */
export const CREW = {
  startRoom: 3, maxRoom: 6, roomPrices: [100000, 250000, 500000],
  candidates: 3, newFacesEvery: 5,

  wagePerSkill: 1000, wageSpread: 600, raise: 0.5,
  /** Units a runner can carry. Sets the biggest budget for each product. */
  capacity: 100,
  skillBase: 0.5, skillStep: 0.2,
  daySpread: 0.6, badDay: 0.12, badDayLoss: [0.02, 0.06],

  /** Below this, a runner may start skimming. */
  honestAt: 60,
  /** Below this, it shows. */
  looksUnhappy: 40,
  /** Averaging under this share of the goal over this many days looks bad. */
  trendDays: 4, trendShare: 0.7,
  /** How fast stealing gets more likely as loyalty drops. 100% of days at honestAt minus this. */
  skimRange: 60, skimShare: [0.4, 0.8],
  quitsBelow: 15, quitChance: 0.1,
  robbed: 0.015, robbedLoss: [0.1, 0.35],
  arrestPerHeat: 0.004, arrestPerStar: 0.002, seized: 0.3,
  bailPerSkill: 8000, bailPerDay: 100,

  loyalty: { low: 20, high: 90, raise: 15, bail: 10, insulted: -10, unpaid: -15, forgiven: 20, example: 10, driftDown: -1, driftUp: 1 },
  recovered: 0.5,

  lieutenantAfter: 20, lieutenantWage: 2, lieutenantCut: 0.1, lieutenantBonus: 0.04, lieutenantSkimCut: 0.5,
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

/** Daily profit as a share of the budget. Cheap product turns over faster. */
export const DAILY_RATE: Record<GoodId, number> = { coke: 0.06, heroin: 0.08, acid: 0.1, weed: 0.13, speed: 0.17, ludes: 0.2 };

export const NAMES = [
  'Ace', 'Birdie', 'Dee', 'Echo', 'Fitz', 'Gil', 'Hutch', 'Izzy', 'Joss', 'Keys', 'Lou', 'Moe',
  'Nix', 'Otis', 'Penny', 'Quinn', 'Red', 'Sunny', 'Tick', 'Vic', 'Wes', 'Yaz', 'Zip', 'Cricket',
] as const;
