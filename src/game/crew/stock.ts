import { addToStash } from '../homeBase';
import { stashRoom } from '../selectors';
import type { GameState, GoodId, Post } from '../types';

/** Hands product to a runner, keeping track of what it cost. */
export function addStock(post: Post, n: number, cost: number) {
  if (n <= 0) return;
  post.paid = (post.paid * post.stock + cost * n) / (post.stock + n);
  post.stock += n;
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
