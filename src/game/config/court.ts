/** Balance numbers for a case against you. */
export const COURT = {
  /** Days between new stars while the case is open, and between your lawyer's tries at it. */
  heatEvery: 5, tryEvery: 5,
  /** Your lawyer's odds on each try: base plus this much per point of skill. */
  winBase: 0.15, winPerSkill: 0.1,
  /** Lose this many times and you're convicted. */
  strikes: 3,

  /** The fine is a share of your cash and bank. It shrinks as you get richer, but never under the least. */
  fineShare: 0.25, fineFrom: 100000, fineShrink: 0.0814, fineLeast: 0.125,
  /** What each politician you backed can take off it, and a lawyer with 100 Connections. */
  favors: { alderman: 0.1, council: 0.2, mayor: 0.35 }, connections: 0.2, mostOff: 0.75,
  /** A second favor without another donation is worth this much of the first. */
  usedWorth: 0.5,

  /** Chance a politician goes back on it: you gave what they asked lately, you didn't, or you already used your favor. */
  backOut: { solid: 0.1, shaky: 0.3, used: 0.5 },
  freshDays: 30,
  /** Nobody wants to be seen with you once you have this many stars. */
  hotFrom: 4, hot: 0.15,
  /** Someone who backed out last time owes you, so it's this much as likely again. */
  owes: 0.5,
  /** An adviser this good warns you about anyone at least this likely to back out. */
  warnSkill: 60, warnAt: 0.4,
} as const;
