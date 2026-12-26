import type { GoodId, PlaceId, Rent } from '../types';

/** Balance numbers for the rival crews. Endless games only, from the crew stage on. */
export const TURF = {
  /** Splitting the corners: your runner there sells this share of normal. */
  split: 0.6,
  /** The same, when your consigliere arranged it. */
  easySplit: 0.75,
  /** At war they undercut you, so your runner sells this share of normal, and they may hit your runner on any day. */
  warSales: 0.6, warHit: 0.18, hitLoss: [0.3, 0.6], hitLoyalty: -10, hitStar: 0.3,
  /** At war they also come for you anywhere, once a day at most: your runners in other boroughs, your stash or you. More often the stronger they are. */
  reach: { base: 0.06, perStrength: 0.002, hurt: [10, 25], stashTaken: [0.2, 0.4] },
  /** Down to this share of what they started with, they call their supplier, whose people show up this many days later. Once a war. */
  help: { below: 0.5, days: 1 },
  /** Every crew is trying to get bigger. Days it takes to gain a point: getting back to what they started with, then growing past it. */
  grow: { back: 2, past: 5, most: 100 },
  /** A crew that works for you buys nothing until they're back to this share of what they started with. */
  buysFrom: 0.5,
  /** Once the crew is gone or works for you, there's nobody undercutting you. */
  ownSales: 1.15,

  /** How strong you are: muscle, respect, a lieutenant and guns. Compared with a crew's strength. */
  might: { perStrength: 8, perRespect: 3, lieutenant: 10, perGun: 3 },
  /** Hitting a crew. Every hit brings the cops. */
  hitStars: 1, hitDamage: [20, 40], lostGuard: 0.4, bestOdds: 0.9,
  /** Days before you can hit the same crew again, and days the guards you send are gone. */
  hitGap: 2,
  /** Peace and buy-ins cost this much per point of the crew's strength. Bringing a crew in takes at least their strength in might. */
  peacePer: 4000, joinPer: 6000,

  /** A crew that works for you buys this much a day per point of strength, compared with an average corner. */
  buysPer: 0.03,
  /** Arrests: chance a day, plus this much per star. Snitching isn't done on the street, so even a boss who hates you talks no more than this often. */
  arrest: 0.012, arrestPerStar: 0.004, mostTalk: 0.3, talkStars: 2, jailDays: 10,
  /** Loyalty of a crew you bring in, lower if you went to war with them. */
  loyalty: { start: 65, afterWar: 40, talked: -20 },
} as const;

/** What you charge a crew that works for you, as a share of the street price, and how it moves their loyalty each day. */
export const CREW_PRICES: Record<Rent, { label: string; share: number; loyalty: number }> = {
  low: { label: 'Cheap', share: 0.55, loyalty: 2 },
  fair: { label: 'Fair', share: 0.7, loyalty: 0 },
  high: { label: 'Steep', share: 0.85, loyalty: -2 },
};

export interface RivalBoss {
  place: PlaceId;
  boss: string;
  crew: string;
  /** What kind of person they are, for the player. */
  about: string;
  /** Starting strength, from 0 to 100. */
  strength: number;
  /** Their cut of your runner's sales while you pay to work their corners. */
  toll: number;
  /** How likely they are to hit your runner at war, compared to normal. */
  temper: number;
  /** Some won't share their corners. */
  splits: boolean;
  /** Hard to talk to, whoever you send. */
  stubborn?: boolean;
  /** Strength their supplier can send in a war. Players never meet these suppliers. */
  backup: number;
  /** What they sell, and what they'd buy from you. */
  good: GoodId;
}

/** Everyone here is made up. The Bronx is yours, so nobody runs it. */
export const RIVALS: readonly RivalBoss[] = [
  { place: 'harlem', boss: 'Dex', crew: 'the Lenox Kings', strength: 45, toll: 0.2, temper: 1, splits: true, backup: 40, good: 'heroin', about: 'Wants respect more than money, but he wants money too.' },
  { place: 'park', boss: 'Lady Pearl', crew: 'the Pearl crew', strength: 30, toll: 0.15, temper: 0.6, splits: true, backup: 20, good: 'weed', about: 'Easy to deal with and hard to fool. Her crew is small.' },
  { place: 'midtown', boss: 'Silk Varga', crew: 'the Varga outfit', strength: 65, toll: 0.25, temper: 0.8, splits: true, backup: 60, good: 'coke', about: 'Expensive, calm and connected. The best corners in the city cost the most.' },
  { place: 'brooklyn', boss: 'Hector Ruiz', crew: 'the Bushwick boys', strength: 50, toll: 0.2, temper: 1, splits: true, backup: 45, good: 'speed', about: 'Fair, as long as you are. Holds a grudge forever.' },
  { place: 'coney', boss: 'Wolfie Kaminski', crew: 'the Boardwalk crew', strength: 35, toll: 0.2, temper: 1.6, splits: false, stubborn: true, backup: 25, good: 'ludes', about: "Small crew, short fuse. He won't share a single corner." },
];

export const rivalAt = (place: PlaceId) => RIVALS.find(r => r.place === place);
