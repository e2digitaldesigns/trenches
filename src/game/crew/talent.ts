import { BEEF } from '../config/home';
import { PLACES } from '../config/places';
import { RATINGS } from '../config/ratings';
import { between, chance, pick } from '../rng';
import type { Connected, PlaceId, Prospects, Talent } from '../types';
import { rollRating } from './ratings';

type Dice = { rng: number };

const EVERYWHERE: readonly PlaceId[] = PLACES.map(p => p.id);
/** Runners in the Bronx pick up their own product, so a driver from there would never work at home. */
export const DRIVER_HOMES: readonly PlaceId[] = EVERYWHERE.filter(id => id !== 'bronx');

/** How good someone could get, and what a scout makes of it. Never below what they already are. */
export function rollProspects(dice: Dice, ability: number): Prospects {
  const potential = between(dice, ability, RATINGS.max);
  const off = chance(dice, RATINGS.readRight) ? 0 : between(dice, -RATINGS.readOff, RATINGS.readOff);
  return { potential, scouted: Math.max(ability, Math.min(RATINGS.max, potential + off)) };
}

/** Everything about a new face besides what they do for a living and who they know. */
export function rollTalent(dice: Dice, ability: number, homes: readonly PlaceId[] = EVERYWHERE): Omit<Talent, keyof Connected> {
  return { smarts: rollRating(dice), nerve: rollRating(dice), ...rollProspects(dice, ability), ...rollRoots(dice, homes) };
}

/** Where they're from, and maybe somewhere they shouldn't go back to. */
function rollRoots(dice: Dice, homes: readonly PlaceId[]): Pick<Talent, 'home' | 'beef'> {
  const home = pick(dice, homes);
  return { home, beef: chance(dice, BEEF.chance) ? pick(dice, homes.filter(id => id !== home)) : null };
}

/** What a scout says about someone's potential. The real number is never shown. */
export function scoutRead(ability: number, { potential, scouted }: Prospects): string {
  const room = ability >= potential ? 0 : scouted - ability;
  if (room >= RATINGS.highCeiling) return 'High ceiling';
  return room >= RATINGS.someRoom ? 'Some room to grow' : 'As good as they get';
}
