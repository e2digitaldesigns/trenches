/** What Rusk can do for you, and how much of his full price each part is. */
export type RuskService = 'warnings' | 'cover' | 'stars' | 'fixes' | 'noFavors';

export const RUSK_SERVICES: readonly { id: RuskService; label: string; about: string; share: number }[] = [
  { id: 'warnings', label: 'Warnings', about: 'Tells you a day before narcotics hits a bodega, and before a rival crew hits your runner.', share: 0.35 },
  { id: 'cover', label: 'Cover for your runners', about: 'Keeps narcotics off your runners, so fewer get picked up.', share: 0.35 },
  { id: 'stars', label: 'Cleaning your file', about: 'Takes a star off you every payday, while he\'s happy.', share: 0.2 },
  { id: 'fixes', label: 'Lost paperwork', about: 'Makes your runners\' arrests go away for a quarter less.', share: 0.1 },
  { id: 'noFavors', label: 'No favors', about: 'While you pay him, he doesn\'t come asking you for favors.', share: 0.15 },
];

export const RUSK_DEAL = {
  /** He takes an offer of at least this share of his ask. More on him, and he takes less. */
  floor: 0.85, floorPerLeverage: 0.0025, floorRange: [0.55, 0.95],
  /** Lowball him this many times and he's insulted, and won't talk terms for a while. */
  tries: 3, sulkDays: 7, sulkMood: -10,
  /** Arrests he makes go away cost this much less with lost paperwork. */
  fixOff: 0.25,
  /** A favor you do him is worth this many free weeks of payroll, and a star off your file. */
  favorWeeks: 1,
} as const;
