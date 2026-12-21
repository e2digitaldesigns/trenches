import { CORNERS, CREW, DAILY_RATE } from '../config/crew';
import { FUNDRAISERS } from '../config/fundraisers';
import { goodById } from '../config/goods';
import { placeById } from '../config/places';
import { money } from '../format';
import { say } from '../log';
import { hasPerk } from '../perks';
import { clampQty } from '../quantity';
import type { GameState, GoodId, PlaceId, Post, Runner } from '../types';
import { clearReports, findRunner, lieutenant } from './members';

/** The most a runner can work with. They can only carry so much. */
export const maxBudget = (good: GoodId) => goodById(good).min * CREW.capacity;

/** What an honest runner should make on a normal day. */
export function expectedProfit(s: GameState, r: Runner, post: Post): number {
  const boss = lieutenant(s);
  const skill = CREW.skillBase + CREW.skillStep * r.skill;
  const help = 1 + (boss ? boss.skill * CREW.lieutenantBonus : 0);
  const crowds = hasPerk(s, 'crewBoost') ? FUNDRAISERS.crewBoost : 1;
  return Math.round(post.budget * DAILY_RATE[post.good] * CORNERS[post.place].take * skill * help * crowds);
}

export const runnerAt = (s: GameState, place: PlaceId) => s.crew.find(r => r.post?.place === place);

/** Sends a runner to a corner. Money from their last budget is used first. */
export function assign(s: GameState, id: number, place: PlaceId, good: GoodId, amount: number): boolean {
  const r = findRunner(s, id);
  if (!r || r.id === s.lieutenant) return false;
  const there = runnerAt(s, place);
  if (there && there.id !== id) return false;
  const old = r.post?.budget ?? 0;
  const budget = clampQty(amount, Math.min(maxBudget(good), s.cash + old));
  if (!budget) return false;
  if (r.post?.place !== place || r.post.good !== good) clearReports(r);
  s.cash += old - budget;
  r.post = { place, good, budget, given: budget };
  say(s, `${r.name} is working ${placeById(place).name} with ${money(budget)} of ${goodById(good).name.toLowerCase()}.`);
  return true;
}

export function recall(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r?.post) return false;
  s.cash += r.post.budget;
  say(s, `${r.name} came in and brought back ${money(r.post.budget)}.`);
  r.post = null;
  clearReports(r);
  return true;
}
