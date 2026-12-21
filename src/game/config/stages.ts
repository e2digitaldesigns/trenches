import { WALL } from './wall';
import type { StageId } from '../types';

export interface Stage {
  id: StageId;
  /** Net worth that opens the stage. */
  opensAt: number;
  /** Clean money you have to have made first. */
  cleaned?: number;
  title: string;
  /** Shown when the stage opens. */
  news: string;
  /** You also need someone to run the street for you. */
  needsLieutenant?: boolean;
  /** Players can't reach a stage until it is built. */
  built: boolean;
}

/** Endless mode moves through these in order. */
export const STAGES: readonly Stage[] = [
  { id: 'street', opensAt: 0, title: 'The street', news: '', built: true },
  {
    id: 'crew', opensAt: 250000, title: 'The crew', built: true,
    news: "A kid from the block asks if you're hiring. You've got more money than you can carry in one coat, so maybe you are. Runners sell your product for a percentage. Keep your stash in the Bronx full, and hire a driver to bring it to them.",
  },
  {
    id: 'estate', opensAt: 2000000, needsLieutenant: true, title: 'Real estate', built: true,
    news: "You've got an office now, and a problem: nobody sells a building for a bag of cash. Your street money is dirty. Buy a laundromat, run the money through it, and what comes out is clean.",
  },
  {
    id: 'wall', opensAt: 0, cleaned: WALL.opensAt, title: 'Wall Street', built: true,
    news: "A banker takes you to lunch. He doesn't ask where the money came from, because he never asks anybody. Six companies, in three pairs of rivals. Knock one down and its customers walk across the street to the other. You used to follow prices. Now you can move them.",
  },
];
