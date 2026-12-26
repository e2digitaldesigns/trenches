import type { TieKind } from '../types';

/** Who your people know, and what it's worth. */
export const CONNECTIONS = {
  /** Money on the street goes this much further with somebody at 100. Only your best-connected person counts. */
  street: 0.5,
  /** Chance that somebody at 100 knows a person in a rival crew, and how often that's the crew from where they grew up. */
  knows: 0.3, home: 0.5,
  /** Once a crew has been hearing about you, they come for you this much more often in a war. */
  leaks: 1.5,
  /** What it does to a runner's loyalty when you tell them to drop somebody, and when that person gets hurt or roughed up over you. */
  loyalty: { cut: -10, hurt: -20 },
} as const;

interface TieInfo {
  label: string;
  /** Added to how often their answers are right. */
  truth: number;
  /** How far a range on strength goes either side. */
  half: number;
  /** Chance a day that they start asking about you. */
  asks: number;
}

/** The closer they are, the more you get, and the more they get. */
export const TIES: Record<TieKind, TieInfo> = {
  brother: { label: 'brother', truth: 0.1, half: 7, asks: 0.02 },
  cousin: { label: 'cousin', truth: 0.07, half: 8, asks: 0.015 },
  friend: { label: 'old friend', truth: 0.05, half: 9, asks: 0.01 },
  school: { label: 'friend from school', truth: 0.03, half: 10, asks: 0.005 },
};

/** "a cousin", "an old friend". */
export const aTie = (how: TieKind) => `${how === 'friend' ? 'an' : 'a'} ${TIES[how].label}`;

export const TIE_KINDS = Object.keys(TIES) as TieKind[];
