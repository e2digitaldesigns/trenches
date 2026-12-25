/** How Stu the Shark feels about you, from 0 (furious) to 100 (a good customer). Endless games only. */
export const STU = {
  start: 50,
  /** Every payment helps a little. Clearing the debt helps more, and clearing it fast helps most. */
  repaid: 3, paidOff: 10, fastDays: 10, fast: 10,
  paidGoons: 4, ranAway: -8, caught: -4, shot: -25,
  /** A good customer gets cheaper money, more of it, and fewer visits. An angry Stu does the opposite. */
  goodAt: 70, angryAt: 30,
  goodRate: 0.08, goodLimit: 1.5, angryLimit: 0.5,
  goodGoons: 0.5, angryGoons: 1.6,
} as const;
