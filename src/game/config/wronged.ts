import type { Hurt } from './rat';

/** You hurt somebody for something he didn't do, and he lived. */
export type Wrong = Exclude<Hurt, 'kill'>;

export const WRONGED = {
  /** What the damage costs: this share of what you lost that day, never less than the minimum. */
  bills: { scare: { share: 0.01, min: 2000 }, arm: { share: 0.03, min: 8000 }, hospital: { share: 0.08, min: 20000 } },
  /** A real gift costs this many times as much, and leaves you on better terms than you started. */
  gift: 2, giftTrust: 20,
  /** Chance he tells you who really made the call, once you've made it right. */
  tells: { bills: 0.3, gift: 0.75 },
  /** Days he waits for you to show up, and the chance he does something about it if you don't. */
  waits: [4, 6], strikesBack: 0.75,
  /** Half the time he goes to the cops. Otherwise the one who really did it hears you're looking, and sours on you. */
  stars: 1, ruskMood: -25,
} as const;
