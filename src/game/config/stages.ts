import type { StageId } from '../types';

export interface Stage {
  id: StageId;
  /** Net worth that opens the stage. */
  opensAt: number;
  title: string;
  /** Shown when the stage opens. */
  news: string;
  /** Players can't reach a stage until it is built. */
  built: boolean;
}

/** Endless mode moves through these in order. */
export const STAGES: readonly Stage[] = [
  { id: 'street', opensAt: 0, title: 'The street', news: '', built: true },
  {
    id: 'crew', opensAt: 250000, title: 'The crew', built: true,
    news: "A kid from the block asks if you're hiring. You've got more money than you can carry in one coat, so maybe you are.",
  },
];
