import type { GoodId } from '../types';

/** Balance numbers for supply and demand. Endless games only: the others keep the original one-day busts and floods. */
export const MARKET = {
  /** Chance a day that something new hits the city, and how many days it lasts. */
  newsChance: 0.5, days: [2, 4],
  /** How far each kind of news moves things, compared to normal. */
  shortage: [0.22, 0.4], flood: [2.5, 4.5], craze: [1.8, 3], scare: [0.25, 0.45],
  /** Prices never move further than this from the usual. */
  lowest: 0.2, highest: 5,
  /** Past these, the market list calls it out in color. */
  flagAbove: 1.35, flagBelow: 0.75,
  /** Buyers have more dealers to choose from when there's a lot around, and fewer when there isn't. */
  competition: 0.3,

  /** How much of what you've sold or bought still weighs on the market a day later. */
  glutKept: 0.75, glutWeight: 0.3, glutMin: -0.6, glutMax: 3,
  /** Your own trading shows up in the reasons past this. */
  glutShows: 0.3,
  /** How far from the usual counts as high or low when there's no news behind it. */
  swing: 0.22,
} as const;

/** How much the whole city goes through in a day. Selling about this much at once moves the price a lot. */
export const CITY_SELLS: Record<GoodId, number> = { coke: 600, heroin: 1000, acid: 2000, weed: 4500, speed: 7000, ludes: 10000 };

export type NewsKind = 'shortage' | 'flood' | 'craze' | 'scare';

export interface MarketNews {
  id: string;
  good: GoodId;
  /** Shortages and floods change supply. Crazes and scares change demand. */
  kind: NewsKind;
  text: string;
}

const news = (good: GoodId, kind: NewsKind, ...texts: string[]): MarketNews[] => texts.map((text, i) => ({ id: `${good}-${kind}-${i}`, good, kind, text }));

/** Everything here is made up. */
export const MARKET_NEWS: readonly MarketNews[] = [
  ...news('coke', 'shortage', 'The DEA arrested a huge supplier, so there is less cocaine on the street.', 'The Coast Guard stopped a boat with four tons of cocaine on it.', 'Two cartels are fighting, and nothing is getting through.'),
  ...news('coke', 'flood', 'A new smuggling route opened, and cocaine is everywhere.', 'A crew from Miami is dumping cocaine to get out of town.'),
  ...news('coke', 'craze', 'Wall Street is paying bonuses this week, and every trader wants cocaine.', 'Fashion week is in town, and nobody plans to sleep.'),
  ...news('coke', 'scare', 'A famous actor nearly died from cocaine, and people are staying away from it.', 'Clubs started searching people at the door, so buyers are leaving cocaine at home.'),

  ...news('heroin', 'shortage', 'Customs found a container full of heroin at the docks.', 'The biggest heroin supplier in the city got raided.'),
  ...news('heroin', 'flood', 'A record poppy harvest overseas has heroin pouring in.', 'Two rival crews are undercutting each other on heroin.'),
  ...news('heroin', 'craze', 'A pill mill got shut down, and its customers are switching to heroin.', "Another crew's corners went dark, and their heroin customers need somebody new."),
  ...news('heroin', 'scare', 'A deadly batch of heroin is going around, and people are scared to buy.', 'The city opened new treatment clinics, and fewer people are buying heroin.'),

  ...news('acid', 'shortage', 'The best chemist in the city got arrested, and nobody else can make acid like that.', 'A lab burned down in Jersey, and the acid went with it.'),
  ...news('acid', 'flood', 'Some chemistry students flooded the block with cheap acid.', 'Somebody found an old lab and sold off all the acid in it.'),
  ...news('acid', 'craze', 'A huge outdoor festival is this week, and everybody wants acid.', 'A cult movie is back in theaters, and people want to see it on acid.'),
  ...news('acid', 'scare', 'A bad batch of acid sent a whole party to the hospital.', 'The news keeps running a story about a bad trip, and buyers are nervous.'),

  ...news('weed', 'shortage', 'Police burned the biggest grow upstate, so weed is hard to find.', 'A freeze killed half the weed crop out west.'),
  ...news('weed', 'flood', 'A truckload came up from Florida. Weed is everywhere.', "It's harvest season, and every grower is selling at once."),
  ...news('weed', 'craze', 'A big concert tour is in town, and the whole crowd wants weed.', "It's a long holiday weekend, and everybody is stocking up on weed."),
  ...news('weed', 'scare', 'People died from weed laced with fentanyl, and everybody stopped buying.', 'Bad weed is making people sick, and buyers are staying away.'),

  ...news('speed', 'shortage', 'Pharmacies locked up the pills that speed is made from.', 'The state police raided three speed labs in one night.'),
  ...news('speed', 'flood', 'A biker club is unloading a warehouse full of speed.', 'Somebody hijacked a pharmacy truck, and speed is cheap all over.'),
  ...news('speed', 'craze', "It's finals week. Every student wants speed.", 'Truckers are working double shifts, and they all want speed.'),
  ...news('speed', 'scare', 'Two students collapsed on speed, and the campuses got scared.', 'Finals are over, and nobody needs to stay up anymore.'),

  ...news('ludes', 'shortage', 'The government banned the factory that makes ludes.', 'The last doctor writing scripts for ludes lost his license.'),
  ...news('ludes', 'flood', 'Somebody emptied a pharmacy. Ludes are practically free.', 'A crooked factory shipped a double order of ludes.'),
  ...news('ludes', 'craze', 'Disco night is back, and everybody wants ludes.', 'A rock star told a magazine he loves ludes, and now everyone wants some.'),
  ...news('ludes', 'scare', 'Fake ludes are going around, and nobody trusts them.', 'A club got shut down over ludes, and the others are being careful.'),
];

export const newsById = (id: string): MarketNews | undefined => MARKET_NEWS.find(n => n.id === id);
