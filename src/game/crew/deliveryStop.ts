import { CAUSE_TERMS } from '../config/causes';
import { CORNERS, CREW } from '../config/crew';
import { DRIVERS } from '../config/drivers';
import { HOME } from '../config/home';
import { RATINGS } from '../config/ratings';
import { RULES } from '../config/rules';
import { supplierOf } from '../config/suppliers';
import { calmer } from '../estate/control';
import { book } from '../ledger';
import { say } from '../log';
import { hasPerk } from '../perks';
import { robberyRate } from '../respect';
import { chance } from '../rng';
import { ruskCover } from '../rusk/rusk';
import { marketPrice } from '../supplyDemand';
import { hasPull } from '../town/causes';
import type { Driver, GameState, PlaceId, Post, Runner } from '../types';
import { beefRisk } from './beef';
import { guardsOf } from './muscle';
import { carelessness, points } from './ratings';
import { stolenFrom } from './robberies';
import { supply } from './stock';

/** How a day of trips to one runner went. After trouble the product may still get there, but it wasn't a clean day. */
export type StopResult = 'clean' | 'trouble' | 'lost';

const homeHelps = (driver: Driver, place: PlaceId) => (driver.home === place ? HOME.driving : 1);

/** Chance somebody goes for the car on one trip. */
export const jumpChance = (s: GameState, driver: Driver, place: PlaceId) =>
  DRIVERS.tripRisk * DRIVERS.robbed * (1 - (points(driver.skill) - 1) * DRIVERS.saferPerSkill) * homeHelps(driver, place) * beefRisk(s, [driver, ...guardsOf(s, driver.id)], place) * robberyRate(s, place) * calmer(s, place, 'robberies');

/** Chance the cops pull the car over on one trip. */
export function pullOverChance(s: GameState, driver: Driver, place: PlaceId): number {
  if (hasPerk(s, 'noCops')) return 0;
  return DRIVERS.tripRisk * (carelessness(driver.smarts) * DRIVERS.pulledOver + s.stars * DRIVERS.pulledPerStar) * CORNERS[place].heat * homeHelps(driver, place)
    * calmer(s, place, 'arrests') * ruskCover(s) * (hasPull(s, place) ? CAUSE_TERMS.pullArrests : 1);
}

/** Chance of talking their way out of a traffic stop. */
export const talkOut = ({ nerve }: Driver) => DRIVERS.talkBase + DRIVERS.talkNerve * nerve / RATINGS.max;

/** Keeps one runner going, a bag at a time. Losing a load ends it for the day. */
export function drop(s: GameState, driver: Driver, r: Runner & { post: Post }, total: number): StopResult {
  let result: StopResult = 'clean';
  for (let left = total; left > 0; left -= CREW.carry) {
    const trip = makeTrip(s, driver, r, Math.min(CREW.carry, left));
    if (trip === 'lost') return trip;
    if (trip === 'trouble') result = trip;
  }
  return result;
}

/** One trip from the stash to the corner. */
function makeTrip(s: GameState, driver: Driver, r: Runner & { post: Post }, units: number): StopResult {
  const { post } = r;
  let result: StopResult = 'clean';
  if (chance(s, jumpChance(s, driver, post.place))) {
    if (jumped(s, driver, r, units)) return 'lost';
    result = 'trouble';
  }
  if (chance(s, pullOverChance(s, driver, post.place))) {
    if (pulledOver(s, driver, post, units)) return 'lost';
    result = 'trouble';
  }
  supply(s, post, units);
  return result;
}

/** Somebody went for the car. Returns true if they got the load. */
function jumped(s: GameState, driver: Driver, r: Runner & { post: Post }, units: number): boolean {
  const { good } = r.post;
  if (chance(s, DRIVERS.getaway * driver.nerve / RATINGS.max)) {
    say(s, `Somebody tried to jump ${driver.name}'s car. ${driver.name} kept cool and drove right through it.`, 'good');
    return false;
  }
  const cost = s.stashPaid[good];
  s.stash[good] -= units;
  if (stolenFrom(s, { type: 'robbery', victim: driver.id, to: r.id, lost: Math.round(units * marketPrice(s, good)), good, units, cost }, `Somebody robbed ${driver.name}'s car and took ${units} ${supplierOf(good).unit}.`)) return true;
  s.stash[good] += units; // the guards stopped it
  return false;
}

/** Blue lights in the mirror. Returns true if the cops took the load. */
function pulledOver(s: GameState, driver: Driver, { good }: Post, units: number): boolean {
  if (chance(s, talkOut(driver))) {
    say(s, `The cops pulled ${driver.name} over. ${driver.name} stayed calm and talked their way out of it.`, 'good');
    return false;
  }
  s.stash[good] -= units;
  book(s, 'law', -Math.round(units * s.stashPaid[good]));
  s.stars = Math.min(RULES.maxStars, s.stars + 1);
  const line = `The cops pulled ${driver.name} over and took ${units} ${supplierOf(good).unit}. You have one more star.`;
  say(s, line, 'bad');
  s.notices.push({ type: 'pulledOver', line });
  return true;
}
