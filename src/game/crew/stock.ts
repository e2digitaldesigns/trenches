import { addToStash } from '../homeBase';
import { stashRoom } from '../selectors';
import type { GameState, GoodId, Post } from '../types';

/** Hands product to a runner, keeping track of what it cost. */
export function addStock(post: Post, n: number, cost: number) {
  if (n <= 0) return;
  post.paid = (post.paid * post.stock + cost * n) / (post.stock + n);
  post.stock += n;
}

/** How much the stash can put in a bag that holds this much. */
export const bagRoom = (s: GameState, post: Post, size: number) => Math.min(s.stash[post.good], size - post.stock);

/** Fills a runner's bag from the stash. */
export function fillBag(s: GameState, post: Post, size: number) {
  const n = bagRoom(s, post, size);
  addStock(post, n, s.stashPaid[post.good]);
  s.stash[post.good] -= n;
}

/** Product on its way back to you. Whatever the stash can't hold gets sold off at cost. */
export function backToStash(s: GameState, good: GoodId, n: number, cost: number) {
  const fits = Math.min(n, stashRoom(s));
  if (fits > 0) addToStash(s, good, fits, cost);
  s.cash += Math.round((n - fits) * cost);
}

/** Takes everything a runner is holding back to the stash. */
export function emptyBagOf(s: GameState, post: Post) {
  backToStash(s, post.good, post.stock, post.paid);
  post.stock = 0;
  post.paid = 0;
}
