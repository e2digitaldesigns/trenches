/** Balance numbers for hired muscle. */
export const MUSCLE = {
  candidates: 3,
  /** Most guards one person can have. */
  perPerson: 3,
  wagePerStrength: 800, wageSpread: 400,
  /** A strong guard with no sense is cheaper than a calm one: the wage goes from this share of normal, plus this much more at 100 Smarts. */
  wageHothead: 0.7, wageCalm: 0.5,
  /** Share of trouble a guard stops: base plus this much per point of strength. The next guard stops the same share of what's left. */
  stopBase: 0.4, stopPerStrength: 0.11,
  /** Share of the money they save or win back that they keep, per point of strength. The strongest keep 10%. */
  cutPerStrength: 0.02,
  /** No crew of guards stops more than this share of trouble each. */
  mostStopped: 0.97,
  /** Chance that stopping a robber brings the cops, for someone with no Smarts at all. */
  loud: 0.1,
  /** Odds of winning when sent after a robber. */
  paybackBase: 0.5, paybackPerStrength: 0.09,
} as const;

export const MUSCLE_NAMES = ['Tank', 'Brick', 'Moose', 'Duke', 'Hammer', 'Rocco', 'Bear', 'Knuckles', 'Diesel', 'Boulder', 'Stone', 'Ox',
  'Truck', 'Crusher', 'Vinnie', 'Mack', 'Tiny', 'Bruno', 'Titan', 'Wrench', 'Anvil', 'Sarge', 'Bones', 'Magnus', 'Ram', 'Fridge', 'Bulldog', 'Gus', 'Granite', 'Lefty', 'Rhino', 'Clutch'] as const;
