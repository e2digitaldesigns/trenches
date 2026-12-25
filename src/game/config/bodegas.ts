import type { PlaceId } from '../types';

/** A bodega owner in every borough but the Bronx holds product for you. Endless games only. */
export const BODEGAS: Partial<Record<PlaceId, { name: string; owner: string }>> = {
  harlem: { name: "Ramón's Bodega", owner: 'Ramón' },
  park: { name: 'Columbus Deli', owner: 'Mr. Kim' },
  midtown: { name: '24-Hour Smoke Shop', owner: 'Vic' },
  brooklyn: { name: 'Knickerbocker Grocery', owner: 'Abuela Rosa' },
  coney: { name: 'Surf Avenue Bodega', owner: 'Gus' },
};

export const BODEGA = {
  /** How much one back room holds. */
  room: 100,
  /** He keeps this share of the product's street value when you leave it. */
  fee: 0.03,
  /** Chances a day, for a bodega holding something: he skims a little, or the cops raid it. Stars make raids likelier. */
  skim: 0.03, skimShare: [0.05, 0.15], raid: 0.015, raidPerStar: 0.006,
  /** An angry Rusk can have the place hit while you're dropping off. */
  setUp: 0.3,
} as const;
