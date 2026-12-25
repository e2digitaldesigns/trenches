/** Finding out who set you up at a bodega, and what you do about it. */
export const RAT = {
  /** Asking around costs this share of what you lost, never less than the minimum. The answer is right this often. */
  askShare: 0.02, askMin: 5000, truth: 0.6,
  /** Days before a name comes back, after you pay for one. */
  leadDays: [3, 5],
  /** A bounty: name your price. This share of what you lost is a serious offer, and the more you put up, the likelier the right name comes back. */
  bountyShare: 0.1, bountyMin: 25000, bountyTruth: [0.3, 0.97],
  /** A bounty that big tells the street you don't take a loss lying down. */
  bountyRespect: 1,
  /** An out-of-town hitter costs this share of what you're worth, never less than the minimum. Now and then it gets traced back to you. */
  hitterShare: 0.05, hitterMin: 100000,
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

export type HitterId = 'ghost' | 'philly' | 'kid';
/** Out-of-town hitters: what they cost, against the usual price, and how often their work leads back to you. */
/** Each works on his own terms: the share you pay up front, and what you get back if he fails. */
export const HITTERS: Record<HitterId, { name: string; about: string; terms: string; price: number; traced: number; fails: number; upFront: number; refund: number }> = {
  ghost: { name: 'The Ghost', about: 'Nobody has ever seen his face. The best there is, and he charges like it.', terms: 'Pay it all now. If he fails, you get every dollar back: he cares about his name.', price: 2, traced: 0.03, fails: 0.05, upFront: 1, refund: 1 },
  philly: { name: 'Big Sal from Philly', about: 'Reliable, old school, does what he\'s paid for.', terms: 'Half down, half when it\'s done. If he fails, you only lose the half.', price: 1, traced: 0.1, fails: 0.1, upFront: 0.5, refund: 0 },
  kid: { name: 'A kid from Baltimore', about: 'Cheap and hungry. Talks too much afterward.', terms: 'All of it up front, no refunds.', price: 0.4, traced: 0.3, fails: 0.25, upFront: 1, refund: 0 },
};

export type HitStyle = 'accident' | 'robbery' | 'message';
/** How it goes down: cost, how often it leads back to you, and what the street makes of it. */
export const HIT_STYLES: Record<HitStyle, { label: string; about: string; price: number; traced: number; respect: number; unbelieved?: number }> = {
  accident: { label: 'Make it look like an accident', about: 'Costs more and draws the least heat, but now and then a detective doesn\'t buy it.', price: 1.5, traced: 0.5, respect: 0, unbelieved: 0.15 },
  robbery: { label: 'Make it look like a robbery', about: 'Wrong place, wrong time. The usual.', price: 1, traced: 1, respect: 1 },
  message: { label: 'Send a message', about: 'Everybody knows who did it and why. Respect, and heat.', price: 1, traced: 1.5, respect: 3 },
};

/** What your muscle can do to someone. Getting even wins back respect, but the neighborhood loved its bodega man: killing him costs you there, and charity is how you earn it back.
 * Payback is the share of what you lost he coughs up. */
/** What your muscle can do to someone, from a talking-to to the worst. Payback is the share of what you lost he coughs up. */
export const HURTS: Record<Hurt, { label: string; payback: number; stars: number; starOdds: number; respect: number; trust: number; othersTrust: number }> = {
  scare: { label: 'Scare him', payback: 0.25, stars: 1, starOdds: 0.1, respect: 0, trust: -20, othersTrust: 0 },
  arm: { label: 'Break his arm', payback: 0.5, stars: 1, starOdds: 0.5, respect: 1, trust: -60, othersTrust: -10 },
  hospital: { label: 'Put him in the hospital', payback: 0.75, stars: 1, starOdds: 1, respect: 1, trust: -100, othersTrust: -20 },
  kill: { label: 'Kill him', payback: 0, stars: 2, starOdds: 1, respect: -2, trust: -100, othersTrust: -40 },
};
