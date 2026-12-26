/** Balance numbers. Change these to retune the game, and raise RULES_VERSION when you do. */
export const RULES_VERSION = 36;

export const RULES = {
  cash: 2000, debt: 5500, space: 100, health: 100,
  debtRate: 0.1, debtLimit: 25000, debtMax: 1e12, logKeep: 200,

  stockChance: 0.85, minInStock: 3, spikeChance: 0.06, crashChance: 0.08,
  mugChance: 0.08,
  /** Endless games: nobody mugs you through this day, while you learn the ropes. */
  safeDays: 5,
  findChance: 0.08, coatChance: 0.1, gunChance: 0.1,

  copBase: 0.1, copPerUnit: 0.0012, copMax: 0.36, copPerStar: 0.06, maxStars: 5,
  shotHits: 0.34, aimBase: 0.4, aimPerGun: 0.12, doctorBelow: 70,

  // Donation = stars x a share of cash and bank, never above stars x stars x (capBase + capPerDay x day).
  donationShare: 0.05,
  /** Endless games: the share per star at $100,000, shrinking as you get richer, so clearing five stars costs about 20% at $100,000 and under 2% at $100 million. */
  donationShareEndless: 0.0133, donationShrink: 0.375, donationFrom: 100000, donationMin: 200, donationCapBase: 250, donationCapPerDay: 150,

  // Bribe = cops x (base + perDay x day) x (1 + perStar x stars) + a share of cash.
  bribeBase: 300, bribePerDay: 200, bribePerStar: 0.5, bribeCashShare: 0.1,
  bribeRefuse: 0.25, bribeRefusePerStar: 0.08,

  dirtyCopShare: 0.5, dirtyCopStars: 2,
  hospitalBase: 10, hospitalPerDay: 1,
  coatBonus: 40, stashBonus: 40, stashPrice: 500, gunSpace: 5, maxGuns: 3,
} as const;
