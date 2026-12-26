/** How people are rated. Every rating runs from 1 to 100. */
export const RATINGS = {
  max: 100,
  /** The formulas count in points from 1 to 5. This much of a rating makes one point. */
  perPoint: 20,
  /** Where a new face's ratings land. */
  newFace: [20, 100],
  /** How often a scout's read of someone's potential is right, and how far off it is when it isn't. */
  readRight: 0.75, readOff: 30,
  /** Room to grow, as a scout sees it. */
  highCeiling: 25, someRoom: 8,
  /** Smarts and nerve swing the odds this far either way. 50 changes nothing. */
  swing: 0.3,
  /** What good work adds to a skill, up to their potential. */
  growth: { runner: 1, driver: 1, muscle: 5, lawyer: 2 },
  /** You hear about it every this many points. */
  tellEvery: 5,
} as const;

/** Every kind of person you can hire. */
export type Role = 'runner' | 'driver' | 'muscle' | 'lawyer' | 'consigliere';
export type RatingName = 'ability' | 'smarts' | 'nerve' | 'connections' | 'ethics' | 'potential' | 'reputation';

const STREET = 'Who they know. Your best-connected person makes money on the street go further, and anybody might know somebody in another crew.';

/** What each rating means for the job, in the player's words. */
export const RATING_INFO: Record<Role, Partial<Record<RatingName, string>>> = {
  runner: {
    ability: 'How well they sell.',
    smarts: 'Spots undercovers and stays out of cuffs.',
    nerve: 'Stays calm when robbed, and quiet when arrested.',
    connections: STREET,
    potential: 'How good they could get. It\'s a scout\'s guess, and scouts get it wrong sometimes.',
    reputation: 'How the street sees them. Robbers pick on people nobody is afraid of.',
  },
  driver: {
    ability: 'How well they drive, and how many runners they reach in a day.',
    smarts: 'Picks routes that dodge the cops.',
    nerve: 'Stays calm when pulled over or jumped.',
    connections: STREET,
    potential: 'How good they could get. It\'s a scout\'s guess, and scouts get it wrong sometimes.',
  },
  muscle: {
    ability: 'How often they win a fight.',
    smarts: 'Knows when not to swing, so the cops stay away.',
    nerve: 'Stands their ground when they\'re outnumbered.',
    connections: STREET,
    potential: 'How strong they could get. It\'s a scout\'s guess, and scouts get it wrong sometimes.',
  },
  lawyer: {
    ability: 'How often they win in court.',
    connections: 'Who they know: judges, the DA, politicians. It takes money off bail and fines, and works on the street like anybody else\'s.',
    ethics: 'High won\'t touch anything shady. Low will do whatever you pay for.',
    potential: 'How good they could get. It\'s a scout\'s guess, and scouts get it wrong sometimes.',
  },
  consigliere: {
    ability: 'How many suggestions you get each day, and how often they\'re right.',
    connections: 'Who they know. It makes money on the street go further, and means they have a source of their own in more crews.',
  },
};
