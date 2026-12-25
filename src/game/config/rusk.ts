/** Balance numbers for Detective Rusk. Endless games only. */
export const RUSK = {
  /** He hears your name once the regular cops have stopped you and you're worth this much. */
  noticesAt: 50000,
  /** Days before he finds you, and between meetings after that. */
  firstMeet: [2, 4], meetGap: [6, 10],
  /** On his payroll you pay every this many days: a share of what you're worth, rounded, within these limits. */
  payEvery: 7, payShare: 0.02, payMin: 2000, payMax: 50000,
  /** -100 means he owns you, 100 means you own him. Mood runs from 0 (angry) to 100. */
  startLeverage: -20, startMood: 50,
  /** A happy detective on your payroll takes a star off you every payday. */
  starMood: 50,
  /** How much he cuts the chance your runners get picked up. */
  coverPaid: 0.6, coverOwned: 0.3, coverMood: 40,
  /** Chance he warns you before a rival crew hits your runner, and how much worse it gets when he's angry and lying to you. */
  warnPaid: 0.45, warnOwned: 0.7, warnMood: 50, lieMood: 30, lies: 1.3,
  /** An angry detective quietly hurts you: chance a day, and how much of the stash a raid takes. */
  /** Odds the wire gets past him: he trusts a man who pays him, and he searches a man he's mad at. */
  wireOdds: { paid: 0.88, usual: 0.6, angry: 0.35 },
  angryAt: 25, revenge: 0.08, raidShare: 0.3,
  /** Scenes that open up as the rope moves. */
  squeezeAt: -60, flipAt: 80,
} as const;

export type RuskScene = 'intro' | 'double' | 'ratCrew' | 'holdBag' | 'wire' | 'promotion' | 'paperwork' | 'squeeze' | 'flip';

export interface RuskChoice {
  id: string;
  label: string;
}

/** What he says, and the ways to answer. Some lines are filled in when the meeting happens. */
export const SCENES: Record<RuskScene, { title: string; line: string; choices: readonly RuskChoice[] }> = {
  intro: {
    title: 'Detective Rusk wants to talk', line: '"Brannigan wrote your name down. I read everything Brannigan writes. So tell me: how can you help me?"',
    choices: [{ id: 'pay', label: 'Put me on your payroll' }, { id: 'info', label: 'I hear things about other dealers' }, { id: 'dumb', label: "I don't know what you mean" }],
  },
  double: {
    title: 'Rusk needs more', line: '"My captain is sniffing around. I need double this week to keep him busy."',
    choices: [{ id: 'payDouble', label: 'Pay double' }, { id: 'payUsual', label: 'Pay what we agreed' }, { id: 'refuse', label: 'Not this week' }],
  },
  ratCrew: {
    title: 'Rusk wants a name', line: '"Give me something on {boss}. Where they keep it, who carries it."',
    choices: [{ id: 'giveUp', label: 'Give him {crew}' }, { id: 'fakeName', label: 'Give him a fake name' }, { id: 'refuse', label: "I don't rat" }],
  },
  holdBag: {
    title: 'Rusk needs a favor', line: '"Hold this bag for me for a few days. Don\'t open it."',
    choices: [{ id: 'hold', label: 'Hold it, and take a look inside' }, { id: 'refuse', label: "I'm not holding your bag" }],
  },
  wire: {
    title: 'A chance to get something on Rusk', line: 'He wants to meet in the diner tonight. A friend of yours can wire you up for it.',
    choices: [{ id: 'wear', label: 'Wear the wire' }, { id: 'skip', label: 'Too risky' }],
  },
  promotion: {
    title: 'Rusk wants a promotion', line: '"I\'m up for lieutenant. I need a big bust, and you\'re going to give me one."',
    choices: [{ id: 'rivalStash', label: "Give him {crew}'s stash" }, { id: 'ownRunner', label: 'Give him one of your runners' }, { id: 'refuse', label: 'Find your own bust' }],
  },
  paperwork: {
    title: 'Rusk heard something', line: '"Narcotics is about to pick up some of your people. I can lose the paperwork, for a price."',
    choices: [{ id: 'pay', label: 'Pay him to lose it' }, { id: 'decline', label: "We'll take our chances" }],
  },
  squeeze: {
    title: 'Rusk thinks he owns you', line: '"You\'re mine now. From here on I take a tenth of whatever you\'re carrying."',
    choices: [{ id: 'pay', label: 'Pay him' }, { id: 'refuse', label: 'Tell him no' }],
  },
  flip: {
    title: 'You have enough on Rusk', line: 'Between the bag, the tapes and the payments, you could end his career with one phone call. He knows it.',
    choices: [{ id: 'own', label: 'He works for you now' }, { id: 'release', label: 'Let him off the hook' }],
  },
};
