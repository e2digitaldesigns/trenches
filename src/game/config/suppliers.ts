import type { GoodId } from '../types';
import { goodById } from './goods';

/** Balance numbers for buying straight from the source. */
export const SUPPLY = {
  month: 30,
  /** Owing them from last month raises the price by this much. */
  lateRaise: 0.2,
  /** You can order up to this many times what you agreed to. */
  orderLimit: 2,
  /** Exit fee, in months of orders. Ending a war costs more. */
  exitMonths: 2, peaceMarkup: 1.5,
  /** Days before they'll deal with you again. */
  cooldown: 30,

  // Dealers want size / month x (base + perRespect x respect) a day, at a share of the usual street price.
  dealerBase: 0.6, dealerPerRespect: 0.05, dealerSpread: [0.6, 1.4], dealerPay: [0.65, 0.8],

  // Once you're at war.
  hitChance: 0.15, hurt: [20, 45], stashTaken: [0.4, 0.8],

  /** Your crew's loyalty drops this much if you deal with people they hate. */
  shameLoyalty: 15,
} as const;

export interface Supplier {
  good: GoodId;
  /** Starts a sentence, like "The cartel". */
  name: string;
  contact: string;
  /** What to call an amount of it, like "bricks". */
  unit: string;
  /** How much you and the crew have to sell before they call, and how rich you have to be. */
  callsAt: number;
  worthAt: number;
  /** Monthly amounts for a small, medium and large deal. */
  sizes: readonly [number, number, number];
  /** Who they are, for the call. */
  about: string;
  /** What they say when you meet. */
  pitch: string;
  /** Your crew and the street think less of you for dealing with them. */
  shameful?: boolean;
}

/** Everyone here is made up. */
export const SUPPLIERS: readonly Supplier[] = [
  {
    good: 'coke', name: 'The cartel', contact: 'Inés Aldana', unit: 'bricks', callsAt: 250, worthAt: 500000, sizes: [100, 300, 1000],
    about: 'She speaks for the South American cartel that makes it.',
    pitch: 'You sell a lot of our product, and three other people get paid first. Buy from me. The more you promise, the less it costs.',
  },
  {
    good: 'heroin', name: 'The Bellandi family', contact: 'Sal Bellandi', unit: 'heroin', callsAt: 300, worthAt: 400000, sizes: [150, 500, 1500],
    about: 'His family has been bringing it in through the docks since before you were born.',
    pitch: "My grandfather shook on every deal he made, and nobody broke one twice. So let's shake.",
  },
  {
    good: 'acid', name: 'The Blackridge Militia', contact: 'Wade Tuttle', unit: 'acid', callsAt: 400, worthAt: 0, sizes: [300, 1000, 3000], shameful: true,
    about: "He runs a far-right militia out of the Tennessee hills. They're racists, they're broke, and it turns out they own a chemistry set.",
    pitch: "I don't like you, and I don't like your city. But I like money, and we cook more of this than we can sell.",
  },
  {
    good: 'weed', name: 'The Fog Valley growers', contact: 'Juniper', unit: 'weed', callsAt: 500, worthAt: 0, sizes: [500, 1500, 4000],
    about: 'She speaks for a few dozen farms in the hills of northern California.',
    pitch: "It's a family farm. The family just has a lot of rifles. Tell me how much you need and I'll plant it.",
  },
  {
    good: 'speed', name: 'The Rust Devils', contact: 'Dutch', unit: 'speed', callsAt: 600, worthAt: 0, sizes: [500, 2000, 6000],
    about: 'He rides with a biker club that cooks it out in the Arizona desert.',
    pitch: "We ride through once a month. You take what you said you'd take, or we stay a while.",
  },
  {
    good: 'ludes', name: "Dr. Penrose's people", contact: 'Dr. Penrose', unit: 'ludes', callsAt: 600, worthAt: 0, sizes: [500, 2000, 6000],
    about: 'He owns a pill factory in Florida that makes twice what it writes down.',
    pitch: 'I run a respectable business. My associates, sadly, do not. Please order on time.',
  },
];

export const supplierOf = (good: GoodId): Supplier => SUPPLIERS.find(s => s.good === good)!;

export const DEAL_NAMES = ['Small', 'Medium', 'Large'] as const;
/** Price as a share of the usual street price, by deal size. */
const DEAL_PRICES = [0.55, 0.48, 0.41] as const;

export const usualPrice = (good: GoodId) => (goodById(good).min + goodById(good).max) / 2;

export interface DealTerms {
  amount: number;
  price: number;
}

export const termsOf = (good: GoodId, size: number): DealTerms => ({
  amount: supplierOf(good).sizes[size],
  price: Math.round(usualPrice(good) * DEAL_PRICES[size]),
});
