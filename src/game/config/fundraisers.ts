import type { PerkId, PlaceId } from '../types';

/** Balance numbers for people who stop you and ask for a donation. */
export const FUNDRAISERS = {
  /** Chance per ride that somebody has something to ask, and the days between requests. */
  chance: 0.15, gap: 4,
  /** Nobody asks before the crew stage unless your bank and product add up to this much. */
  noticedAt: 250000,
  /** Cheapest donation. Above that it's a share of your cash and bank. */
  min: 1000,
  /** The share shrinks as you get richer, the same way star prices do, so asks never take a big bite out of a fortune. */
  shrinkFrom: 100000, shrink: 0.375,

  /** What the perks do. */
  partyPrices: 1.1, crewBoost: 1.25,
} as const;

export interface Fundraiser {
  /** Also the name of the perk you get. */
  id: PerkId;
  /** Where they find you. */
  places: readonly PlaceId[];
  title: string;
  /** Who is asking, and what for. */
  ask: string;
  /** Share of your cash and bank they hope for. */
  share: number;
  /** Nobody asks more than this for some things, however rich you are. */
  most?: number;
  days: number;
  /** The perk, in a few words. */
  perk: string;
  /** What you get, in the window. Follows "For the next 10 days, ". */
  promise: string;
  /** Anything that happens right away. */
  now?: string;
  /** Said when you pay, and when the perk ends. */
  thanks: string;
  over: string;
  needsCrew?: boolean;
}

/** Everyone here is made up. */
export const FUNDRAISER_LIST: readonly Fundraiser[] = [
  {
    id: 'freeCare', places: ['harlem'], title: 'A new cancer wing', share: 0.05, days: 10,
    ask: 'Dr. Adeyemi runs Harlem hospital, and she\'s been trying to build a cancer wing for six years. She doesn\'t ask where your money comes from.',
    perk: 'Free hospital care', promise: 'the hospital treats you for free',
    thanks: 'Your name goes on a wall in the new cancer wing.', over: 'The hospital is charging you again.',
  },
  {
    id: 'noCops', places: ['midtown', 'bronx', 'brooklyn'], title: 'The Police Athletic League', share: 0.08, days: 3,
    ask: 'Sergeant Brannigan is raising money so kids can box, play ball and stay off your corners. He knows exactly who you are.',
    perk: 'Cops leave you alone', promise: 'the cops leave you and your crew alone', now: 'All your stars go away.',
    thanks: 'Sergeant Brannigan shook your hand and lost your file.', over: "Sergeant Brannigan's favor ran out. The cops are watching again.",
  },
  {
    id: 'noRobberies', places: ['bronx', 'harlem', 'brooklyn'], title: 'A roof for the school gym', share: 0.04, days: 7,
    ask: "Principal Vargas has buckets all over the gym floor and a basketball team that won't stop slipping on them.",
    perk: 'No robberies', promise: 'the whole neighborhood keeps watch, so nobody robs you or your crew',
    thanks: 'The gym has a roof, and every parent on the block is looking out for you.', over: 'The neighborhood stopped keeping watch for you.',
  },
  {
    id: 'respect', places: ['park'], title: 'Fix up the playground', share: 0.04, days: 14,
    ask: 'Mrs. Whitfield from the parks committee has two broken swings, no slide and a very long list.',
    perk: "Respect won't fade", promise: "your respect won't fade", now: 'You gain one respect.',
    thanks: 'Kids are lined up for the new slide, and everybody knows who paid for it.', over: 'People have moved on from the playground.',
  },
  {
    id: 'party', places: ['brooklyn', 'coney'], title: 'A block party', share: 0.012, most: 8000, days: 5,
    ask: 'DJ Marlowe wants to close the street and bring in speakers, food and half the city. All he needs is somebody to pay for it.',
    perk: 'Sell for 10% more', promise: 'everybody is in a good mood, and you sell everything for 10% more',
    thanks: "The block party is on, and it isn't stopping.", over: 'The block party is finally over. Prices are back to normal.',
  },
  {
    id: 'crewBoost', places: ['coney', 'midtown'], title: 'Fireworks on the boardwalk', share: 0.03, most: 25000, days: 7, needsCrew: true,
    ask: 'Rosa Fontaine sells tickets on the boardwalk, and the city cut her fireworks. A week of shows would pack the place.',
    perk: 'Runners earn 25% more', promise: 'crowds are out late, and your runners earn 25% more',
    thanks: 'The first fireworks went up tonight, and the corners are packed.', over: 'The fireworks are over, and so are the crowds.',
  },
];

export const fundraiserById = (id: PerkId): Fundraiser => FUNDRAISER_LIST.find(f => f.id === id)!;
