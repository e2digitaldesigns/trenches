import { GOODS, goodById } from './config/goods';
import { say } from './log';
import { between, pick } from './rng';
import { isEndless, room } from './selectors';
import { addToBag } from './trade';
import type { FoundBag, GameState, GoodId } from './types';

/** Somebody ditched a bag on the train. Endless games ask if you want it, and the 30 and 90-day games just take it. Returns the room it needs. */
export function findBag(s: GameState): number {
  const cheapGoods = GOODS.slice(2);
  const good = pick(s, cheapGoods).id;
  const count = Math.min(room(s), between(s, 2, 9));
  if (isEndless(s)) {
    s.pending.push({ type: 'foundBag', good, count });
    return count;
  }
  pickUp(s, good, count);
  s.notices.push({ type: 'found', good, count });
  return 0; // already in your coat
}

/** As much of the bag as your coat can hold right now. */
export const bagFits = (s: GameState, { count }: FoundBag) => Math.max(0, Math.min(count, room(s)));

export function answerFoundBag(s: GameState, bag: FoundBag, take: boolean): boolean {
  const n = bagFits(s, bag);
  if (take && !n) return false;
  s.pending.shift();
  if (take) pickUp(s, bag.good, n);
  else say(s, `You saw a bag of ${goodById(bag.good).name.toLowerCase()} on the train and left it there.`);
  return true;
}

function pickUp(s: GameState, good: GoodId, n: number) {
  addToBag(s, good, n, 0);
  say(s, `Found ${n} ${goodById(good).name.toLowerCase()} in a bag somebody ditched on the train.`, 'good');
}
