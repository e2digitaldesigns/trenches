import type { GameLength } from '../types';

interface Rank {
  from: number;
  name: string;
}

export interface Mode {
  label: string;
  short: string;
  bankRate: number;
  blurb: string;
  ranks: readonly Rank[];
}

const ranks = (king: number, kingpin: number, big: number, connected: number): Rank[] => [
  { from: king, name: 'King of New York' },
  { from: kingpin, name: 'Kingpin' },
  { from: big, name: 'Big timer' },
  { from: connected, name: 'Connected' },
  { from: 1, name: 'Corner hustler' },
  { from: -Infinity, name: 'In the hole' },
];

export const MODES: Record<GameLength, Mode> = {
  30: { label: '30 days', short: '30-day', bankRate: 0.05, blurb: 'The classic. Quick and tight.', ranks: ranks(5e6, 1.5e6, 4e5, 75000) },
  90: { label: '90 days', short: '90-day', bankRate: 0.01, blurb: 'Time to build an empire, and more chances to lose it.', ranks: ranks(6e7, 2.5e7, 5e6, 5e5) },
  // The bank pays nothing here, or riding trains forever would beat trading.
  0: { label: 'Endless', short: 'endless', bankRate: 0, blurb: 'No last day. Play until you cash out or get killed.', ranks: ranks(5e8, 1.5e8, 4e7, 4e6) },
};

export const MODE_ORDER: readonly GameLength[] = [30, 90, 0];
