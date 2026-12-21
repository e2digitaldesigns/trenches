import { lotById } from '../config/estate';
import { FIRE } from '../config/trouble';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance, pick } from '../rng';
import type { Fire, GameState, Property } from '../types';
import { ownedLot, owns, sellLot } from './properties';

export const repairCost = (s: GameState, { paid }: Property) => Math.round(paid * FIRE.repair * (owns(s, 'builder') ? 1 - FIRE.builderHelps : 1));

/** Burns one building down, and asks what you want to do about it. */
export function burn(s: GameState, property: Property, cause: string) {
  property.burned = true;
  say(s, `${lotById(property.lot)?.name} burned. ${cause}`, 'bad');
  s.pending.push({ type: 'fire', lot: property.lot, cause });
}

export function fireBreaksOut(s: GameState): boolean {
  const standing = s.properties.filter(p => !p.burned);
  if (standing.length < FIRE.needs || !chance(s, FIRE.chance)) return false;
  burn(s, pick(s, standing), pick(s, ['It started in the wiring.', 'Somebody left something on the stove.', 'Nobody knows how it started.']));
  return true;
}

/** Repairs take clean money and a few days. */
export function repair(s: GameState, id: string): boolean {
  const property = ownedLot(s, id);
  if (!property?.burned) return false;
  const cost = repairCost(s, property);
  if (s.bank < cost) return false;
  s.bank -= cost;
  book(s, 'buildings', -cost);
  property.burned = false;
  property.closedUntil = s.day + FIRE.daysClosed;
  say(s, `You paid ${money(cost)} to fix ${lotById(id)?.name}. It opens again on day ${property.closedUntil + 1}.`);
  return true;
}

export type FireChoice = 'repair' | 'later' | 'sell';

export function answerFire(s: GameState, { lot }: Fire, choice: FireChoice): boolean {
  if (choice === 'repair' && !repair(s, lot)) return false;
  if (choice === 'sell' && !sellLot(s, lot)) return false;
  s.pending.shift();
  return true;
}
