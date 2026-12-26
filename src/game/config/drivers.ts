/** Balance numbers for the people who move product from the stash to the crew. */
export const DRIVERS = {
  candidates: 2, max: 3,
  wagePerSkill: 600, wageSpread: 300,
  /** Runners a driver can reach in a day: base plus this much per point of skill, rounded down. */
  stopsBase: 1, stopsPerSkill: 0.5,
  /** Chance per stop that somebody robs the car. Better drivers pick better routes. */
  robbed: 0.05, saferPerSkill: 0.12,
  /** Best odds of driving off when somebody jumps the car, at 100 Nerve. */
  getaway: 0.3,
  /** Traffic stops: chance per stop for each point of carelessness, plus this much per star. */
  pulledOver: 0.0085, pulledPerStar: 0.004,
  /** Odds of talking their way out: base plus this much at 100 Nerve. If it goes badly the load is gone and you get a star. */
  talkBase: 0.15, talkNerve: 0.6,
  /** Only visits a runner once their bag is down to this share. */
  refillBelow: 0.6,
} as const;

export const DRIVER_NAMES = ['Wheels', 'Dash', 'Mags', 'Turbo', 'Cab', 'Lucky', 'Roadie', 'Skids', 'Jersey', 'Axle', 'Pilot', 'Ramona'] as const;
