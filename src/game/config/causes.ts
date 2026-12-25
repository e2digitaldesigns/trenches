import type { PerkId, PlaceId } from '../types';

/** What giving to a cause does: respect in its borough, pull with the local alderman, or a perk for a while. */
export type CauseGift = 'respect' | 'campaign' | PerkId;

export interface Cause {
  key: string;
  place: PlaceId;
  name: string;
  about: string;
  gift: CauseGift;
  /** How much they hope for, compared with an ordinary ask. */
  ask: number;
}

/** Everyone here is made up. Each borough has a few causes and an alderman's race. */
export const CAUSES: readonly Cause[] = [
  { key: 'bronxClub', place: 'bronx', name: 'Bronx Boys & Girls Club', gift: 'respect', ask: 1, about: 'Keeps kids off the corners. The Bronx thinks better of you.' },
  { key: 'bronxClinic', place: 'bronx', name: 'Tremont Community Clinic', gift: 'freeCare', ask: 1.5, about: 'Free care at the hospital for a while.' },
  { key: 'bronxLeague', place: 'bronx', name: 'Bronx Little League', gift: 'noRobberies', ask: 1.5, about: 'Parents keep an eye on the streets. Nobody robs you or your crew for a while.' },
  { key: 'bronxAlderman', place: 'bronx', name: 'Ray Ortiz for Alderman', gift: 'campaign', ask: 2, about: 'He returns favors. Cops in the Bronx go easier on you and your runners for a while.' },

  { key: 'harlemPantry', place: 'harlem', name: 'Harlem Food Pantry', gift: 'respect', ask: 1, about: 'Feeds the neighborhood. Harlem thinks better of you.' },
  { key: 'harlemHospital', place: 'harlem', name: 'Harlem Hospital Fund', gift: 'freeCare', ask: 1.5, about: 'Free care at the hospital for a while.' },
  { key: 'harlemBlock', place: 'harlem', name: 'Lenox Avenue Block Association', gift: 'party', ask: 1.5, about: 'Block parties all over town. Everything you sell goes for more for a while.' },
  { key: 'harlemAlderman', place: 'harlem', name: 'Denise Carter for Alderman', gift: 'campaign', ask: 2, about: 'She remembers her friends. Cops in Harlem go easier on you and your runners for a while.' },

  { key: 'parkConservancy', place: 'park', name: 'Central Park Conservancy', gift: 'respect', ask: 1, about: 'Keeps the park green and safe. Central Park thinks better of you.' },
  { key: 'parkPrecinct', place: 'park', name: 'Friends of the 22nd Precinct', gift: 'noCops', ask: 2.5, about: 'A new squad car buys a lot of goodwill. The cops leave you alone for a while.' },
  { key: 'parkAlderman', place: 'park', name: 'Tom Whitley for Alderman', gift: 'campaign', ask: 2, about: 'He owes his donors. Cops around the park go easier on you and your runners for a while.' },

  { key: 'midtownShelter', place: 'midtown', name: 'Midtown Shelter', gift: 'respect', ask: 1, about: 'A bed for anyone who needs one. Midtown thinks better of you.' },
  { key: 'midtownTheater', place: 'midtown', name: 'Theater District Fund', gift: 'party', ask: 1.5, about: 'Opening nights all week. Everything you sell goes for more for a while.' },
  { key: 'midtownBusiness', place: 'midtown', name: 'Midtown Business Alliance', gift: 'crewBoost', ask: 1.5, about: 'Crowds on every corner. Your runners sell more for a while.' },
  { key: 'midtownAlderman', place: 'midtown', name: 'Alan Pierce for Alderman', gift: 'campaign', ask: 2, about: 'Expensive, and worth it. Cops in Midtown go easier on you and your runners for a while.' },

  { key: 'brooklynChurch', place: 'brooklyn', name: "St. Brendan's Church", gift: 'respect', ask: 1, about: 'Give to the church and Brooklyn thinks better of you.' },
  { key: 'brooklynYouth', place: 'brooklyn', name: 'Bushwick Youth Center', gift: 'noRobberies', ask: 1.5, about: 'Gives the neighborhood kids somewhere to be. Nobody robs you or your crew for a while.' },
  { key: 'brooklynAlderman', place: 'brooklyn', name: 'Marisol Vega for Alderman', gift: 'campaign', ask: 2, about: 'She knows who helped her win. Cops in Brooklyn go easier on you and your runners for a while.' },

  { key: 'coneyLeague', place: 'coney', name: 'Coney Island Youth League', gift: 'respect', ask: 1, about: 'Summer ball for the neighborhood kids. Coney Island thinks better of you.' },
  { key: 'coneyMerchants', place: 'coney', name: 'Boardwalk Merchants Association', gift: 'party', ask: 1.5, about: 'Fireworks every night. Everything you sell goes for more for a while.' },
  { key: 'coneyLifeguards', place: 'coney', name: 'Coney Island Lifeguard Fund', gift: 'freeCare', ask: 1.5, about: 'Free care at the hospital for a while.' },
  { key: 'coneyAlderman', place: 'coney', name: 'Vinnie Caruso for Alderman', gift: 'campaign', ask: 2, about: 'His father ran this district too. Cops in Coney Island go easier on you and your runners for a while.' },
];

export const causesIn = (place: PlaceId) => CAUSES.filter(c => c.place === place);
export const causeByKey = (key: string) => CAUSES.find(c => c.key === key);

export const CAUSE_TERMS = {
  /** An ordinary ask is this share of what you're worth, never less than the minimum. */
  share: 0.004, min: 1000,
  /** Days between gifts to the same cause. */
  gap: 10,
  /** Days a perk or a campaign's favor lasts when you give what they asked. */
  perkDays: 7, campaignDays: 10,
  /** In a borough where you backed the alderman: cops this much less likely, talking your way out this much easier, runners arrested this much less. */
  pullCops: 0.6, pullTalk: 0.15, pullArrests: 0.7,
} as const;
