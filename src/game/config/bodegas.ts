import type { PlaceId } from '../types';

export interface BodegaSpot {
  name: string;
  owner: string;
  /** How much the back room can ever hold. Bigger stores, bigger rooms. */
  size: number;
  /** The share of street value he asks for whatever you leave. */
  cut: number;
}

/** A bodega owner in every borough but the Bronx holds product for you. Endless games only. */
export const BODEGAS: Partial<Record<PlaceId, BodegaSpot>> = {
  harlem: { name: "Ramón's Bodega", owner: 'Ramón', size: 150, cut: 0.04 },
  park: { name: 'Columbus Deli', owner: 'Mr. Kim', size: 80, cut: 0.03 },
  midtown: { name: '24-Hour Smoke Shop', owner: 'Vic', size: 60, cut: 0.06 },
  brooklyn: { name: 'Knickerbocker Grocery', owner: 'Abuela Rosa', size: 200, cut: 0.03 },
  coney: { name: 'Surf Avenue Bodega', owner: 'Gus', size: 120, cut: 0.05 },
};

export const BODEGA = {
  /** What a back room held, and the cut, before deals existed. Old saves keep these. */
  room: 100,
  fee: 0.03,
  /** Chances a day, for a bodega holding something: he skims a little, or the cops raid it. Stars make raids likelier. */
  skim: 0.03, skimShare: [0.05, 0.15], raid: 0.015, raidPerStar: 0.006,
  /** An angry Rusk can have the place hit while you're dropping off. */
  setUp: 0.3,
  /** His weekly price for 100 spaces is this share of what you're worth, never less than the minimum. Up front, he wants this many weeks. */
  rentShare: 0.001, rentMin: 500, rentEvery: 7, upFront: 2,
  /** He takes an offer worth at least this much of his ask, a number only he knows. Each lowball wears on him, and after this many he walks for a few days. */
  floor: [0.65, 0.9], tries: 3, walkDays: 5,
  /** Sending muscle gets you this much off, at the cost of his trust. A star, sometimes. */
  leanOff: 0.4, leanTrust: -40, leanStar: 0.2,
  /** Trust from 0 to 100. Low trust means more skimming, and he might tip off the cops. */
  trustStart: 60, trustPaid: 2, trustMissed: -10, trustWalk: -10, lowTrust: 30, tipOff: 0.01,
} as const;
