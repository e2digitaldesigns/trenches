import type { GameState, Tip } from '../types';
import { aboutBooks, aboutGuards, aboutLieutenant, aboutRunners, aboutStock } from './crewTopics';
import { aboutCase } from './courtTopics';
import { aboutBank, aboutDebt, aboutSuppliers } from './moneyTopics';
import { aboutBuildings, aboutPushing, aboutTaxes } from './estateTopics';
import { aboutSec, aboutStocks } from './wallTopics';
import { aboutBuying, aboutSelling } from './streetTopics';
import { aboutRespect, aboutRusk, aboutSetUp, aboutWronged } from './troubleTopics';

/** A good answer and a bad one to the same question. They read alike on purpose. */
export interface Answers {
  good: Tip;
  bad: Tip;
}

export interface Topic {
  id: string;
  /** Doesn't matter on days you stay in the office. */
  streetOnly?: boolean;
  /** Returns null when there's nothing useful to say. */
  think: (s: GameState) => Answers | null;
}

/** Most pressing first. */
export const TOPICS: readonly Topic[] = [
  { id: 'case', think: aboutCase },
  { id: 'setUp', think: aboutSetUp },
  { id: 'wronged', think: aboutWronged },
  { id: 'rusk', think: aboutRusk },
  { id: 'debt', think: aboutDebt },
  { id: 'respect', streetOnly: true, think: aboutRespect },
  { id: 'books', think: aboutBooks },
  { id: 'lieutenant', think: aboutLieutenant },
  { id: 'taxes', think: aboutTaxes },
  { id: 'sec', think: aboutSec },
  { id: 'stocks', think: aboutStocks },
  { id: 'selling', streetOnly: true, think: aboutSelling },
  { id: 'stock', think: aboutStock },
  { id: 'runners', think: aboutRunners },
  { id: 'buildings', think: aboutBuildings },
  { id: 'buying', streetOnly: true, think: aboutBuying },
  { id: 'pushing', think: aboutPushing },
  { id: 'guards', think: aboutGuards },
  { id: 'suppliers', think: aboutSuppliers },
  { id: 'bank', think: aboutBank },
];
