import { CREW } from '../config/crew';
import { percent } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import type { GameState, Runner } from '../types';
import { changeLoyalty, findRunner, hasRoom, removeRunner } from './members';

export function hire(s: GameState, id: number): boolean {
  const candidate = s.candidates.find(c => c.id === id);
  if (!candidate || !hasRoom(s)) return false;
  s.candidates = s.candidates.filter(c => c.id !== id);
  s.crew.push({ ...candidate, hiredOn: s.day, post: null, rep: CREW.repStart, reports: [], goals: [], goodDays: 0, skimmed: 0 });
  say(s, `${candidate.name} works for you now, for ${percent(candidate.share)} of what they sell.`, 'good');
  return true;
}

export function fire(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r) return false;
  removeRunner(s, r);
  say(s, `You let ${r.name} go.`);
  return true;
}

export const nextShare = (r: Runner) => Math.min(CREW.shareMax, r.share + CREW.raise);

export function giveRaise(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r || r.share >= CREW.shareMax) return false;
  r.share = nextShare(r);
  changeLoyalty(r, CREW.loyalty.raise);
  say(s, `${r.name} got a raise to ${percent(r.share)}.`);
  return true;
}

/** Price of room for one more runner, or null at the limit. */
export const roomPrice = (s: GameState): number | null => CREW.roomPrices[s.crewRoom - CREW.startRoom] ?? null;

export function buyRoom(s: GameState): boolean {
  const price = roomPrice(s);
  if (price === null || s.cash < price) return false;
  s.cash -= price;
  book(s, 'gear', -price);
  s.crewRoom++;
  say(s, `You set up another safe house. There's room for ${s.crewRoom} runners.`, 'good');
  return true;
}
