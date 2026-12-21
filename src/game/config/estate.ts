import type { LotType, PlaceId, Push } from '../types';

/** Balance numbers for the real estate stage. */
export const ESTATE = {
  /** Most money the bank accepts as clean when the stage opens. */
  cleanAtStart: 2000000,
  /** Net worth that gets you the tip to use the bank. */
  tipAt: 1200000,
  startFloor: 250000,
  resale: 0.8,
  /** Each construction company you own takes this much off everything else. */
  builderDiscount: 0.1,

  /** What the lieutenant makes running your route on days you stay in the office. */
  routePerSpace: 1000, routeCashShare: 0.3, routeSkillBase: 0.5, routeSkillStep: 0.1, routeSpread: [0.5, 1.5],
} as const;

export interface LotKind {
  name: string;
  price: number;
  /** Clean income a day. */
  rent: number;
  /** Dirty money it can clean on a normal day. */
  cleans: number;
  blurb: string;
}

export const LOT_KINDS: Record<LotType, LotKind> = {
  laundromat: { name: 'Laundromat', price: 150000, rent: 1500, cleans: 15000, blurb: 'Small, quiet, and full of quarters.' },
  nightclub: { name: 'Nightclub', price: 900000, rent: 6000, cleans: 70000, blurb: 'Nobody counts the door at a full club.' },
  apartments: { name: 'Apartment building', price: 600000, rent: 14000, cleans: 5000, blurb: 'Steady rent, and all of it is clean.' },
  builder: { name: 'Construction company', price: 3000000, rent: 15000, cleans: 220000, blurb: 'Big invoices, and 10% off every other building.' },
};

/** How hard a business gets pushed. Moving more money costs more of it. */
export const PUSHES: Record<Push, { label: string; volume: number; fee: number }> = {
  low: { label: 'Easy', volume: 0.5, fee: 0.1 },
  normal: { label: 'Normal', volume: 1, fee: 0.2 },
  high: { label: 'Hard', volume: 2, fee: 0.35 },
};
export const PUSH_ORDER: readonly Push[] = ['low', 'normal', 'high'];

/** Prices, rent and volume all follow the neighborhood. */
export const LOT_MARKET: Record<PlaceId, number> = { bronx: 0.8, harlem: 0.9, park: 1.5, midtown: 1.8, brooklyn: 1, coney: 0.9 };

export interface Lot {
  id: string;
  name: string;
  place: PlaceId;
  type: LotType;
}

const lots = (place: PlaceId, ...list: [LotType, string][]): Lot[] => list.map(([type, name], i) => ({ id: `${place}${i + 1}`, name, place, type }));

export const LOTS: readonly Lot[] = [
  ...lots('bronx', ['laundromat', 'Tremont Wash'], ['apartments', 'Fordham Arms'], ['apartments', 'Concourse Court'], ['nightclub', 'The Boiler Room']),
  ...lots('harlem', ['laundromat', 'Lenox Laundry'], ['apartments', 'Sugar Hill House'], ['nightclub', 'The Velvet Note'], ['apartments', 'Morningside Flats']),
  ...lots('park', ['laundromat', 'West Side Cleaners'], ['apartments', 'Parkview Towers'], ['apartments', 'The Belmore'], ['nightclub', 'Club Orchid']),
  ...lots('midtown', ['laundromat', 'Eighth Avenue Suds'], ['nightclub', 'Club Eclipse'], ['nightclub', 'The Mirror'], ['builder', 'Ironline Builders']),
  ...lots('brooklyn', ['laundromat', 'Bergen Bubbles'], ['builder', 'Red Hook Concrete'], ['apartments', 'Atlantic Lofts'], ['nightclub', 'The Foundry']),
  ...lots('coney', ['laundromat', 'Surf Avenue Wash'], ['nightclub', 'The Mermaid Room'], ['apartments', 'Boardwalk Apartments'], ['builder', 'Neptune Paving']),
];

export const lotById = (id: string): Lot | undefined => LOTS.find(lot => lot.id === id);
