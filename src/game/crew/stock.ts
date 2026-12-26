import { CREW } from '../config/crew';
import { addToStash } from '../homeBase';
import { stashRoom } from '../selectors';
import type { GameState, GoodId, Post } from '../types';

/** Hands product to a runner, keeping track of what it cost. */
export function addStock(post: Post, n: number, cost: number) {
  if (n <= 0) return;
  post.paid = (post.paid * post.stock + cost * n) / (post.stock + n);
  post.stock += n;
}

/** Room left on a runner. */
export const carryRoom = (post: Post) => Math.max(0, CREW.carry - post.stock);

/** What a runner still needs to sell this many today and end the day with a full bag. */
export const stillNeeds = (post: Post, selling: number) => Math.max(0, selling + CREW.carry - post.stock);

/** Moves product from the stash to a runner. */
export function supply(s: GameState, post: Post, n: number) {
  addStock(post, n, s.stashPaid[post.good]);
  s.stash[post.good] -= n;
}

/** Gives a runner product they lost. What they can't carry goes to the stash. */
export function returnStock(s: GameState, post: Post, n: number, cost: number) {
  const fits = Math.min(n, carryRoom(post));
  addStock(post, fits, cost);
  if (n > fits) backToStash(s, post.good, n - fits, cost);
}

/** Product on its way back to you. Whatever the stash can't hold gets sold off at cost. */
export function backToStash(s: GameState, good: GoodId, n: number, cost: number) {
  const fits = Math.min(n, stashRoom(s));
  if (fits > 0) addToStash(s, good, fits, cost);
  s.cash += Math.round((n - fits) * cost);
}

/** Runners used to carry days of product. Anything over the limit goes back to the stash. */
export function trimBag(s: GameState, post: Post) {
  const extra = post.stock - CREW.carry;
  if (extra <= 0) return;
  post.stock = CREW.carry;
  backToStash(s, post.good, extra, post.paid);
}

/** Takes everything a runner is holding back to the stash. */
export function emptyBagOf(s: GameState, post: Post) {
  backToStash(s, post.good, post.stock, post.paid);
  post.stock = 0;
  post.paid = 0;
}
