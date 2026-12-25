/** Finding out who set you up at a bodega, and what you do about it. */
export const RAT = {
  /** Asking around costs this share of what you lost, never less than the minimum. The answer is right this often. */
  askShare: 0.02, askMin: 5000, truth: 0.6,
  /** A bounty: name your price. This share of what you lost is a serious offer, and the more you put up, the likelier the right name comes back. */
  bountyShare: 0.1, bountyMin: 25000, bountyTruth: [0.3, 0.97],
  /** A bounty that big tells the street you don't take a loss lying down. */
  bountyRespect: 1,
  /** An out-of-town hitter costs this share of what you're worth, never less than the minimum. Now and then it gets traced back to you. */
  hitterShare: 0.05, hitterMin: 100000, hitterTraced: 0.1,
  /** Killing a cop brings this many stars if it's traced back to you. */
  copKillStars: 5,
  /** With the upper hand on Rusk, the tape gets you this share of what you lost back: all of it. */
  tapeLeverage: 25, tapeBack: 1,
  /** On top of that, he works the next few paydays for free. */
  tapeFreeWeeks: 4,
  /** With the owner gone, his family will sign the store over for this many of his weeks. It's yours then: no rent, no cut, every space. */
  takeOverWeeks: 20, takeOverMin: 25000,
  /** Running a store you own, every week, per 100 spaces: the clerk's wages, and what the register takes in, which goes in the bank clean. People shop more where they respect you. */
  shopWages: 1500, shopSales: 2500,
} as const;

export type Hurt = 'scare' | 'arm' | 'hospital' | 'kill';

/** What your muscle can do to someone. Getting even wins back respect, but the neighborhood loved its bodega man: killing him costs you there, and charity is how you earn it back.
 * Payback is the share of what you lost he coughs up. */
/** What your muscle can do to someone, from a talking-to to the worst. Payback is the share of what you lost he coughs up. */
export const HURTS: Record<Hurt, { label: string; payback: number; stars: number; starOdds: number; respect: number; trust: number; othersTrust: number }> = {
  scare: { label: 'Scare him', payback: 0.25, stars: 1, starOdds: 0.1, respect: 0, trust: -20, othersTrust: 0 },
  arm: { label: 'Break his arm', payback: 0.5, stars: 1, starOdds: 0.5, respect: 1, trust: -60, othersTrust: -10 },
  hospital: { label: 'Put him in the hospital', payback: 0.75, stars: 1, starOdds: 1, respect: 1, trust: -100, othersTrust: -20 },
  kill: { label: 'Kill him', payback: 0, stars: 2, starOdds: 1, respect: -2, trust: -100, othersTrust: -40 },
};
