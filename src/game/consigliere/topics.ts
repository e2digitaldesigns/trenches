import type { GameState, Tip } from '../types';
import { aboutBooks, aboutDrivers, aboutGuards, aboutLieutenant, aboutRunners, aboutStock, aboutUnhappy } from './crewTopics';
import { aboutCase } from './courtTopics';
import { aboutBank, aboutDebt, aboutSuppliers } from './moneyTopics';
import { aboutBuildings, aboutPushing, aboutTaxes } from './estateTopics';
import { aboutSec, aboutStocks } from './wallTopics';
import { aboutBuying, aboutSelling } from './streetTopics';
import { aboutRespect, aboutRusk, aboutSetUp, aboutStars, aboutWronged } from './troubleTopics';

/** A good answer and a bad one to the same question. They read alike on purpose. */
export interface Answers {
  good: Tip;
  bad: Tip;
}

export interface Topic {
  id: string;
  /** Doesn't matter on days you stay in the office. */
  streetOnly?: boolean;
  /** Can't wait, so it comes up every day until it's dealt with. */
  urgent?: boolean;
  /** About today's prices, so it's new every day. Fills in when there's nothing else to say. */
  prices?: boolean;
  /** Returns null when there's nothing useful to say. */
  think: (s: GameState) => Answers | null;
}

/** Most pressing first. */
export const TOPICS: readonly Topic[] = [
  { id: 'case', urgent: true, think: aboutCase },
  { id: 'setUp', urgent: true, think: aboutSetUp },
  { id: 'wronged', urgent: true, think: aboutWronged },
  { id: 'rusk', urgent: true, think: aboutRusk },
  { id: 'debt', think: aboutDebt },
  { id: 'respect', streetOnly: true, think: aboutRespect },
  { id: 'stars', think: aboutStars },
  { id: 'books', think: aboutBooks },
  { id: 'unhappy', think: aboutUnhappy },
  { id: 'lieutenant', think: aboutLieutenant },
  { id: 'taxes', think: aboutTaxes },
  { id: 'sec', think: aboutSec },
  { id: 'stocks', prices: true, think: aboutStocks },
  { id: 'selling', prices: true, streetOnly: true, think: aboutSelling },
  { id: 'stock', think: aboutStock },
  { id: 'drivers', think: aboutDrivers },
  { id: 'runners', think: aboutRunners },
  { id: 'buildings', think: aboutBuildings },
  { id: 'buying', prices: true, streetOnly: true, think: aboutBuying },
  { id: 'pushing', think: aboutPushing },
  { id: 'guards', think: aboutGuards },
  { id: 'suppliers', think: aboutSuppliers },
  { id: 'bank', think: aboutBank },
];
