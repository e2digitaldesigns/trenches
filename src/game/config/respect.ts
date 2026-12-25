/** How the street sees you, and what happens when you hit back at robbers. Endless games only. */
export const RESPECT = {
  /** Every borough has its own respect from 0 to 10. Overall respect is the average. */
  start: 5, max: 10,
  /** How often you and your crew get robbed in a borough at each level of its respect, compared to normal. */
  robberies: [2.5, 2.15, 1.8, 1.5, 1.25, 1, 0.75, 0.55, 0.35, 0.18, 0.05],
  /** Being feared wears off. Every this many days, a borough above the starting level drops by one. */
  fadesEvery: 10,

  /** Fighting back on the spot. Your guard helps if you have one with you. */
  fightBase: 0.45, fightPerGun: 0.12, fightPerStrength: 0.06,
  selfBase: 0.4, selfPerGun: 0.12, hurt: [6, 18], selfStar: 0.35,
  crewBase: 0.35, crewPerSkill: 0.09, crewLieutenant: 0.1, crewStar: 0.25, crewCut: 0.25, crewFailed: -5, topOdds: 0.95,
  victimBase: 0.3, victimPerSkill: 0.07, victimPerRep: 0.03,
  /** Days nobody dares steal from you after you make an example of a thief. */
  scaredDays: 7,
  /** A lieutenant stops making examples once you have this many stars. */
  lieutenantCareful: 2,
  hadTheirBack: 10, leftHanging: -8,
} as const;
