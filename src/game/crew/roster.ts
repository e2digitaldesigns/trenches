import { CREW } from '../config/crew';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import type { GameState } from '../types';
import { changeLoyalty, findRunner, hasRoom, removeRunner } from './members';

export function hire(s: GameState, id: number): boolean {
  const candidate = s.candidates.find(c => c.id === id);
  if (!candidate || !hasRoom(s)) return false;
  s.candidates = s.candidates.filter(c => c.id !== id);
  s.crew.push({ ...candidate, hiredOn: s.day, post: null, reports: [], goals: [], skimmed: 0 });
  say(s, `${candidate.name} works for you now, for ${money(candidate.wage)} a day.`, 'good');
  return true;
}

export function fire(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r) return false;
  removeRunner(s, r);
  say(s, `You let ${r.name} go.`);
  return true;
}

export const nextWage = (wage: number) => Math.round(wage * (1 + CREW.raise));

export function giveRaise(s: GameState, id: number): boolean {
  const r = findRunner(s, id);
  if (!r) return false;
  r.wage = nextWage(r.wage);
  changeLoyalty(r, CREW.loyalty.raise);
  say(s, `${r.name} got a raise to ${money(r.wage)} a day.`);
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
