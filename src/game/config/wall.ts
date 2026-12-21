import type { StockId } from '../types';

/** Balance numbers for Wall Street. */
export const WALL = {
  /** Clean money you've made before a banker calls. */
  opensAt: 20000000,

  // How prices move on an ordinary day. Fair value drifts slowly, and the price wobbles around it.
  drift: 0.001, fairSwing: 0.012, wobble: 0.04, wobbleKept: 0.7,
  /** Days of prices to keep for the charts. */
  history: 40,
  /** Dollars it takes to push a price up by about a third. Your push fades by this share a day. */
  liquidity: 250000000, pushFades: 0.35, pushMax: 0.8,

  /** Company news that has nothing to do with you, and how much of it rubs off on the rival. */
  newsChance: 0.14, news: [0.08, 0.2], rubsOff: 0.5, newsShows: 4,
} as const;

export const PAPER = {
  name: 'The City Ledger',
  price: 8000000,
  /** Daily profit at full trust. */
  income: 60000,
  startTrust: 70, trustPerDay: 3,
  /** Days between stories, and days before a fake one falls apart by itself. */
  gap: 3, lasts: 5,
  /** Effect of a story at full trust. The rival feels part of it the other way. */
  smear: [0.35, 0.55], puff: [0.2, 0.32], rival: 0.5,
  smearCosts: 12, puffCosts: 6, correctionEarns: 5, truthEarns: 8,
  /** Some of the damage from a smear never quite goes away. */
  scar: 0.03,
} as const;

export const SEC = {
  agent: 'Walter Pike',
  /** Trades this many days before a story look bad, and so do trades while a fake one is running. */
  lookBack: 3,
  before: 1.2, during: 0.8, mostAtOnce: 40,
  /** Trading on a tip before it's public. */
  tip: 1.2,
  cools: 1.6,
  visitsAt: 35, visitPerPoint: 0.004, gap: 9,
  fineBase: 500000, fineShare: 0.12,
  paidCools: 40, lawyerBase: 0.25, lawyerPerSkill: 0.1, lawyerCools: 25, lawyerLost: 1.5,
  frozenDays: 10, frozenCools: 30,
} as const;

export const TIPS = {
  /** Chance a day per nightclub that somebody says too much. */
  perClub: 0.03, most: 0.12,
  days: 4, change: [0.12, 0.24],
} as const;

export interface Company {
  id: StockId;
  name: string;
  /** Short name on the board. */
  ticker: string;
  rival: StockId;
  ceo: string;
  price: number;
  /** What a fake story says, and what a flattering one says. */
  smear: string;
  puff: string;
  /** Things that happen without you, going up and going down. They're also what your clubs hear about first. */
  good: readonly string[];
  bad: readonly string[];
}

export interface Industry {
  name: string;
  pair: readonly [StockId, StockId];
}

/** Hurt one and its customers go to the other. */
export const INDUSTRIES: readonly Industry[] = [
  { name: 'Airlines', pair: ['kestrel', 'harbor'] },
  { name: 'Soda', pair: ['royal', 'fizz'] },
  { name: 'Electronics', pair: ['vantek', 'orbit'] },
];

/** Every company and person here is made up. */
export const COMPANIES: readonly Company[] = [
  {
    id: 'kestrel', name: 'Kestrel Air', ticker: 'KSTL', rival: 'harbor', ceo: 'Dana Whitlow', price: 84,
    smear: 'Kestrel Air CEO afraid of flying, takes the bus to work',
    puff: 'Kestrel Air named the friendliest airline in the sky',
    good: ['Kestrel Air won the route to London.', 'Kestrel Air is filling every seat this month.'],
    bad: ['Kestrel Air grounded a dozen planes for repairs.', 'Kestrel Air pilots are talking about a walkout.'],
  },
  {
    id: 'harbor', name: 'Blue Harbor', ticker: 'BLHB', rival: 'kestrel', ceo: 'Preston Vale', price: 61,
    smear: 'Blue Harbor lost the same suitcase nine times, insiders say',
    puff: 'Blue Harbor passengers "never want to land"',
    good: ['Blue Harbor ordered twenty new jets.', 'Blue Harbor beat its numbers for the quarter.'],
    bad: ['Blue Harbor is paying a big fine over late flights.', 'Blue Harbor missed its numbers for the quarter.'],
  },
  {
    id: 'royal', name: 'Royal Pop', ticker: 'RPOP', rival: 'fizz', ceo: 'Grant Colby', price: 118,
    smear: 'Royal Pop CEO caught drinking Fizz-Up in a parked car',
    puff: 'Doctors baffled: Royal Pop drinkers "just seem happier"',
    good: ['Royal Pop signed the biggest singer in the country.', 'Royal Pop is selling out all summer.'],
    bad: ['Royal Pop changed its recipe, and people hate it.', 'Royal Pop recalled a million bottles.'],
  },
  {
    id: 'fizz', name: 'Fizz-Up', ticker: 'FIZZ', rival: 'royal', ceo: 'Marcy Dell', price: 47,
    smear: 'Fizz-Up "secret ingredient" is mostly tap water, source claims',
    puff: 'Fizz-Up is the drink of the future, says man from the future',
    good: ['Fizz-Up got into every movie theater in the country.', 'Fizz-Up has a new flavor, and stores can\'t keep it.'],
    bad: ['Fizz-Up lost its biggest bottling plant.', 'Fizz-Up spent a fortune on an ad nobody understood.'],
  },
  {
    id: 'vantek', name: 'Vantek', ticker: 'VNTK', rival: 'orbit', ceo: 'Howard Brisk', price: 152,
    smear: 'Vantek stereos pick up police radio, and the police are upset',
    puff: 'Vantek engineers "ten years ahead", says Vantek',
    good: ['Vantek has a tape player that fits in a pocket.', 'Vantek won a huge government contract.'],
    bad: ['Vantek TVs are overheating.', 'Vantek\'s best engineer quit.'],
  },
  {
    id: 'orbit', name: 'Orbit', ticker: 'ORBT', rival: 'vantek', ceo: 'Lena Marsh', price: 73,
    smear: 'Orbit home computer beaten at chess by a pigeon',
    puff: 'Orbit home computer "basically a genius", neighbor reports',
    good: ['Orbit is putting a computer in every school.', 'Orbit\'s new game is all anybody talks about.'],
    bad: ['Orbit is sitting on a warehouse of games nobody bought.', 'Orbit pushed its new computer back a year.'],
  },
];

export const companyById = (id: StockId): Company => COMPANIES.find(c => c.id === id)!;
