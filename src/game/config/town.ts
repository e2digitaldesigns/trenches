import { BODEGAS } from './bodegas';
import type { PlaceId } from '../types';

/** Places to visit in each borough. Endless games only. */
export type SpotId = 'gym' | 'pawn' | 'hospital' | 'barber' | 'charity' | 'diner' | 'lawOffice' | 'arcade' | 'bar' | 'bodega';

export interface Spot {
  id: SpotId;
  place: PlaceId;
  name: string;
  about: string;
  /** Opens this tab of the hire window: runners, drivers, muscle, lawyer. */
  hires?: number;
}

export const SPOTS: readonly Spot[] = [
  { id: 'gym', place: 'bronx', name: "Sully's Gym", about: 'Train to get tougher, so you win more fist fights. Every win raises your respect, and respect keeps muggers away. Muscle for hire works out here too.', hires: 2 },
  { id: 'pawn', place: 'bronx', name: 'Grand Concourse Pawn', about: 'Buys and sells guns, no questions asked. Has a bulletproof vest in the back, too.' },
  { id: 'hospital', place: 'harlem', name: 'Harlem Hospital', about: 'Patches you up, for a price.' },
  { id: 'barber', place: 'harlem', name: "Lenny's Barbershop", about: 'Everybody talks in a barber chair. A haircut buys you the gossip.' },
  { id: 'charity', place: 'park', name: 'Park Kids Fund', about: 'A donation takes a star off you.' },
  { id: 'diner', place: 'midtown', name: 'The Starlight Diner', about: 'Where people meet who shouldn\u2019t be seen together. Detective Rusk keeps a booth.' },
  { id: 'lawOffice', place: 'midtown', name: 'Feld & Marsh, attorneys', about: 'Lawyers who take clients like you.', hires: 3 },
  { id: 'charity', place: 'brooklyn', name: 'Brooklyn Soup Kitchen', about: 'A donation takes a star off you.' },
  { id: 'arcade', place: 'coney', name: 'Boardwalk Arcade', about: 'Kids looking for work hang around here. So do cops.', hires: 0 },
  { id: 'bar', place: 'coney', name: 'The Anchor Bar', about: 'Drivers between jobs drink here.', hires: 1 },
];

/** Every borough but the Bronx has a bodega that will hold product for you. */
const BODEGA_SPOTS: Spot[] = (Object.entries(BODEGAS) as [PlaceId, { name: string; owner: string }][]).map(([place, { name, owner }]) => ({
  id: 'bodega', place, name, about: `${owner} will keep product in the back for a small cut. He might skim, and the cops might raid it.`,
}));

export const spotsIn = (place: PlaceId) => [...SPOTS, ...BODEGA_SPOTS].filter(spot => spot.place === place);

export const TOWN = {
  /** Training costs this much per level you already have, and takes a day. */
  trainPer: 1500, toughMax: 5,
  /** Each level of toughness: better odds once a fist fight starts. Winning fights raises your respect, and that's what keeps muggers away. */
  fightPerTough: 0.05,
  gunBuy: 750, gunSell: 200,
  /** A bulletproof vest raises your health limit, once. */
  vest: 6000, vestHealth: 150,
  /** A hospital wing. Off every hospital bill and doctor visit after: given quietly, or with your name on it. */
  wing: 1000000, wingQuiet: 0.15, wingNamed: 0.2,
  /** Your name on a wing: Harlem loves you, and the IRS and the cops start asking where the money came from. */
  wingRespect: 3, wingIrs: 30, wingStars: 1,
  haircut: 150,
  /** Brannigan works his favorite borough for this many days. Cops are this much likelier there, and less likely elsewhere. */
  hotDays: 3, hot: 1.6, cool: 0.8,
} as const;
