/** The shark's goons: when they come, what they collect, and how hard they hit. */
export const GOONS = {
  start: 15000, base: 0.1, perDouble: 0.04, max: 0.3, perGrudge: 0.08, maxGrudge: 5,
  /** Days they leave you alone after a new loan. */
  grace: 5,
  /** They always leave you this much in cash, bank and product combined. */
  leave: 1000,
  share: 0.25, escape: 0.55, hurtMin: 10, hurtMax: 40, hurtTop: 100000,
} as const;
