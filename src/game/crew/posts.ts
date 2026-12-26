import { CORNERS, CREW, SELLS } from '../config/crew';
import { FUNDRAISERS } from '../config/fundraisers';
import { HOME } from '../config/home';
import { goodById } from '../config/goods';
import { placeById } from '../config/places';
import { say } from '../log';
import { hasPerk } from '../perks';
import { clampQty } from '../quantity';
import { place } from '../selectors';
import { turfSales } from '../turf/turf';
import { customers, marketPrice } from '../supplyDemand';
import { removeFromBag } from '../trade';
import type { GameState, GoodId, PlaceId, Post, Runner } from '../types';
import { clearReports, findRunner, lieutenant } from './members';
import { points } from './ratings';
import { addStock, emptyBagOf } from './stock';

type Job = Pick<Post, 'place' | 'good'>;

/** How much a runner sells on a normal day, if they have enough product. */
export function dailySales(s: GameState, r: Runner, job: Job): number {
  const boss = lieutenant(s);
  const skill = CREW.skillBase + CREW.skillStep * points(r.skill);
  const help = 1 + (boss ? points(boss.skill) * CREW.lieutenantBonus : 0);
  const crowds = hasPerk(s, 'crewBoost') ? FUNDRAISERS.crewBoost : 1;
  const known = 1 + (r.rep - CREW.repStart) * CREW.repSales;
  return SELLS[job.good] * CORNERS[job.place].take * turfSales(s, job.place) * (r.home === job.place ? HOME.sales : 1) * skill * help * crowds * known * customers(s, job.good);
}

/** What an honest runner should hand you on a normal day, after their percentage. */
export const dailyGoal = (s: GameState, r: Runner, job: Job, units = dailySales(s, r, job)) => Math.round(units * marketPrice(s, job.good) * (1 - r.share));

/** The most a runner can hold. */
export const bagSize = (s: GameState, r: Runner, job: Job) => Math.ceil(dailySales(s, r, job) * CREW.bagDays);

export const runnerAt = (s: GameState, at: PlaceId) => s.crew.find(r => r.post?.place === at);

/** Sends a runner to a corner. If they switch product, what they had goes back to the stash. */
export function assign(s: GameState, id: number, at: PlaceId, good: GoodId): boolean {
  const r = findRunner(s, id);
  if (!r || r.id === s.lieutenant || (r.post?.place === at && r.post.good === good)) return false;
  const there = runnerAt(s, at);
  if (there && there.id !== id) return false;
  if (r.post && r.post.good !== good) emptyBagOf(s, r.post);
  r.post = r.post?.good === good ? { ...r.post, place: at } : { place: at, good, stock: 0, paid: 0 };
  clearReports(r);
  say(s, `${r.name} is selling ${goodById(good).name.toLowerCase()} in ${placeById(at).name.replace('The ', 'the ')}.`);
  return true;
}

export function recall(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r?.post) return false;
  emptyBagOf(s, r.post);
  r.post = null;
  clearReports(r);
  say(s, `${r.name} came in and brought back what they had left.`);
  return true;
}

/** The most you can hand a runner from your coat. You have to be on their corner. */
export function handOffMax(s: GameState, r: Runner): number {
  if (!r.post || r.post.place !== place(s).id) return 0;
  return Math.max(0, Math.min(s.bag[r.post.good], bagSize(s, r, r.post) - r.post.stock));
}

export function handOff(s: GameState, id: number, qty: number): boolean {
  const r = findRunner(s, id);
  const n = r ? clampQty(qty, handOffMax(s, r)) : 0;
  if (!r?.post || !n) return false;
  addStock(r.post, n, s.paid[r.post.good]);
  removeFromBag(s, r.post.good, n);
  return true;
}
