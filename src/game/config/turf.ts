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
  /** Every crew is trying to get bigger. Days it takes to win back a point after a beating, up to what they started with. */
  grow: { back: 2 },
  /** Past that they get stronger the way you do, by hiring: the chance a day, and how much stronger each new person makes them. Crews with more money than usual for their size hire more often, within these limits. There's no top. */
  hire: { chance: 0.05, adds: [2, 6], rich: [0.5, 1.5] },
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
  /** What a boss wants to work for you, in weeks of what his crew makes. Each one has his own number, rolled once and never shown, or the price would tell you exactly what they make. */
  worthWeeks: [3.5, 6.5],
  /** Peace costs this share of that. */
  peaceShare: 0.4,
  /** Each time you hurt them, they lose this share of what they make, up to the most. It comes back by this much a day. */
  slump: { hit: [0.1, 0.25], most: 0.6, back: 0.01 },
  /** A boss who's stronger than you won't work for you, or talk about it again for this many days. */
  joinRefused: 7,

  /** A crew that works for you buys this much a day per point of strength, compared with an average corner. */
  buysPer: 0.03,
  /** Arrests: chance a day, plus this much per star. Snitching isn't done on the street, so even a boss who hates you talks no more than this often. */
  arrest: 0.012, arrestPerStar: 0.004, mostTalk: 0.3, talkStars: 2, jailDays: 10,
  /** Loyalty of a crew you bring in, lower if you went to war with them. */
  loyalty: { start: 65, afterWar: 40, talked: -20 },
} as const;

/** What every crew is made of. Rolled for each new game, the same way for all five, so nobody can memorize it. */
export const CREW_ROLL = {
  strength: [15, 100],
  /** What they make in a week, per point of strength. Wide, so a price is only a hint. */
  weekly: [1000, 3500],
  /** Strength their supplier can send in a war. */
  backup: [15, 70],
} as const;

/** What you know about a crew. Until you find something out, that's nothing. */
export const INTEL = {
  /** Beating them gives you a good look: a range this far either side of a number that's already off by up to this much. */
  look: { off: 14, half: 12 },
  lowest: 1,
  /** A wider range than this is no use to anybody, so the game says you don't know enough. */
  widest: 35,
  /** They could have hired since you last looked, so the top goes up this much a day. More for a crew that's building back up. */
  growsPerDay: 0.25, growsAfterWar: 0.5,
  /** What a crew makes changes too, so nobody goes by an answer older than this many days. */
  incomeDays: 30,
  /** Reports you keep on each crew, newest first. */
  kept: 15,
} as const;

/** Paying around to find out about a crew. The price is the same for all of them, or it would give them away. */
export const STREET_MONEY = {
  /** A serious offer is this share of what you're worth, within these limits. */
  share: 0.03, ask: [10000, 100000],
  /** Nobody opens their mouth for less than this share of a serious offer. More than the most buys nothing extra. */
  least: 0.1, most: 2,
  /** What you get for next to nothing, for a serious offer, and for the most: how far a range goes either side, the same for what they make as a share, and how often each answer is right. */
  little: { half: 15, incomeHalf: 0.3, truth: 0.5 },
  serious: { half: 12, incomeHalf: 0.2, truth: 0.75 },
  top: { half: 7, incomeHalf: 0.1, truth: 0.9 },
  /** How far off a wrong answer is, at least and at most, and the lowest and highest it can land. Always enough that the real number isn't in it. */
  wrong: {
    strength: { off: [25, 50], within: [15, Infinity] },
    backup: { off: [20, 35], within: [15, 75] },
    /** What they make, compared with the truth. */
    income: [[0.4, 0.6], [1.6, 2.2]],
  },
  /** Days before people come back, and before you can ask about the same crew again. */
  days: 1, wait: 3,
  /** After you lose a fight, you can find out why for this many days, at this share of the price. People saw it. */
  loss: { days: 7, price: 0.5 },
} as const;

/** People you can ask about a crew without putting money on the street. Truth is how often each answer is right, and half is how far a range goes either side. */
export const SOURCES = {
  /** Days before they get back to you. */
  days: 1,
  /** What the cops have: how strong a crew is, and what their supplier can send. One crew at a time, for a share of a serious offer. It gives him a little more on you. */
  rusk: {
    wait: 7, price: 0.5, leverage: -5, half: 10, friendly: 0.8, cold: 0.65,
    /** When he's angry, most of what he says is a lie, and it makes them sound weaker than they are. This is how far off, and the lowest and highest it can land. */
    angry: 0.25,
    lie: { strength: { off: [15, 35], within: [10, Infinity] }, backup: { off: [15, 30], within: [10, 75] } },
  },
  /** How strong they are and what they make. He's right as often as his other advice. */
  consigliere: { wait: 5, half: 12, incomeHalf: 0.2 },
  /** What people there have seen. Each step needs this much respect in the borough, and the best one you've earned counts. */
  hood: {
    wait: 7,
    steps: [
      { from: 3, half: 15, incomeHalf: 0.3, truth: 0.55, income: false, backup: false },
      { from: 6, half: 12, incomeHalf: 0.2, truth: 0.7, income: true, backup: false },
      { from: 9, half: 8, incomeHalf: 0.15, truth: 0.85, income: true, backup: true },
    ],
  },
} as const;

/** Talking to one of their runners. Truth is how often each answer is right, and half is how far a range goes either side. */
export const RUNNERS = {
  /** Days the guard you send is gone, and days before you can find somebody new after you lose one, rough one up or let one go. */
  days: 1, wait: 5,
  /** A share of a serious offer each time. They tell you the next day, and you can pay them again this many days after that. The fast way. */
  pay: { price: 0.5, wait: 1, half: 10, incomeHalf: 0.2, truth: 0.8 },
  /** Costs no money, but the guard can't do anything else. They talk this often. The slow way. */
  protect: { every: 7, half: 10, incomeHalf: 0.2, truth: 0.85 },
  /** Free and right away, but people say anything to make it stop. The chance the crew finds out who did it, and comes for you the next day. */
  rough: { half: 15, incomeHalf: 0.3, truth: 0.5, foundOut: 0.25 },
  /** Chance a day their boss finds out who's talking. A guard stops the same share of that as of robberies, so an average one leaves about 1%. */
  caught: 0.04,
  /** How often he keeps quiet about it and feeds you fake numbers. The rest of the time they get hurt, and this share of those don't live. */
  fed: 0.5, killed: 0.3,
  /** What he claims, as a share of the truth. Always lower, so you pick a fight you can't win. */
  fake: { strength: [0.45, 0.65], income: [0.5, 0.7], backup: [0.4, 0.7] },
  /** Chance your consigliere knows somebody in a crew himself, at 100 Connections. Without that, he can't check on your informant. */
  ownSource: 0.6,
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
  /** Their cut of your runner's sales while you pay to work their corners. */
  toll: number;
  /** How likely they are to hit your runner at war, compared to normal. */
  temper: number;
  /** Some won't share their corners. */
  splits: boolean;
  /** Hard to talk to, whoever you send. */
  stubborn?: boolean;
  /** What they sell, and what they'd buy from you. */
  good: GoodId;
}

/** Everyone here is made up. The Bronx is yours, so nobody runs it. */
export const RIVALS: readonly RivalBoss[] = [
  { place: 'harlem', boss: 'Dex', crew: 'the Lenox Kings', toll: 0.2, temper: 1, splits: true, good: 'heroin', about: 'Wants respect more than money, but he wants money too.' },
  { place: 'park', boss: 'Lady Pearl', crew: 'the Pearl crew', toll: 0.15, temper: 0.6, splits: true, good: 'weed', about: 'Easy to deal with and hard to fool.' },
  { place: 'midtown', boss: 'Silk Varga', crew: 'the Varga outfit', toll: 0.25, temper: 0.8, splits: true, good: 'coke', about: 'Expensive, calm and connected. The best corners in the city cost the most.' },
  { place: 'brooklyn', boss: 'Hector Ruiz', crew: 'the Bushwick boys', toll: 0.2, temper: 1, splits: true, good: 'speed', about: 'Fair, as long as you are. Holds a grudge forever.' },
  { place: 'coney', boss: 'Wolfie Kaminski', crew: 'the Boardwalk crew', toll: 0.2, temper: 1.6, splits: false, stubborn: true, good: 'ludes', about: "Short fuse. He won't share a single corner." },
];

export const rivalAt = (place: PlaceId) => RIVALS.find(r => r.place === place);
