import type { StageId } from '../types';

export interface Stage {
  id: StageId;
  /** Net worth that opens the stage. */
  opensAt: number;
  /** Shown in the log when the stage opens. */
  news: string;
  /** Players can't reach a stage until it is built. */
  built: boolean;
}

/** Endless mode moves through these in order. */
export const STAGES: readonly Stage[] = [
  { id: 'street', opensAt: 0, news: '', built: true },
  { id: 'crew', opensAt: 250000, news: "A kid from the block asks if you're hiring.", built: false },
];
