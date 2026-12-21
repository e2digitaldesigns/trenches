/** Balance numbers for hired muscle. */
export const MUSCLE = {
  candidates: 2,
  wagePerStrength: 800, wageSpread: 400,
  /** Share of robberies a guard stops: base plus this much per point of strength. */
  stopBase: 0.4, stopPerStrength: 0.11,
  /** Odds of winning when sent after a robber. */
  paybackBase: 0.5, paybackPerStrength: 0.09,
} as const;

export const MUSCLE_NAMES = ['Tank', 'Brick', 'Moose', 'Duke', 'Hammer', 'Rocco', 'Bear', 'Knuckles', 'Diesel', 'Boulder', 'Stone', 'Ox'] as const;
