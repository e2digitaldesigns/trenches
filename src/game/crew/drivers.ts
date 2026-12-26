import { DRIVER_NAMES, DRIVERS } from '../config/drivers';
import { money } from '../format';
import { say } from '../log';
import { between, pick } from '../rng';
import type { Driver, GameState, PlaceId } from '../types';
import { rollConnections } from './connections';
import { points, rollRating } from './ratings';
import { DRIVER_HOMES, rollTalent } from './talent';

function newDriver(s: GameState): Driver {
  const taken = new Set([...s.drivers, ...s.driverCandidates].map(d => d.name));
  const skill = rollRating(s);
  const talent = rollTalent(s, skill, DRIVER_HOMES);
  return {
    id: s.nextRunnerId++,
    name: pick(s, DRIVER_NAMES.filter(name => !taken.has(name))),
    skill,
    ...talent,
    ...rollConnections(s, talent.home),
    wage: Math.round(points(skill) * DRIVERS.wagePerSkill) + between(s, 0, DRIVERS.wageSpread),
  };
}

export function rollDrivers(s: GameState) {
  s.driverCandidates = [];
  while (s.driverCandidates.length < DRIVERS.candidates) s.driverCandidates.push(newDriver(s));
}

export const findDriver = (s: GameState, id: number) => s.drivers.find(d => d.id === id);
/** How many runners they can keep supplied in a day. */
export const stops = ({ skill }: Driver) => Math.floor(DRIVERS.stopsBase + points(skill) * DRIVERS.stopsPerSkill);

export function hireDriver(s: GameState, id: number): boolean {
  const driver = s.driverCandidates.find(d => d.id === id);
  if (!driver || s.drivers.length >= DRIVERS.max) return false;
  s.driverCandidates = s.driverCandidates.filter(d => d.id !== id);
  s.drivers.push(driver);
  say(s, `${driver.name} drives for you now, for ${money(driver.wage)} a day.`, 'good');
  return true;
}

/** Gives a driver a borough to look after first, or none. */
export function coverPlace(s: GameState, id: number, place: PlaceId | null): boolean {
  const driver = findDriver(s, id);
  if (!driver || place === 'bronx' || (driver.covers ?? null) === place) return false;
  driver.covers = place;
  return true;
}

export function fireDriver(s: GameState, id: number): boolean {
  const driver = findDriver(s, id);
  if (!driver) return false;
  s.drivers = s.drivers.filter(d => d !== driver);
  for (const m of s.muscle) if (m.guards === id) m.guards = null;
  say(s, `You let ${driver.name} go.`);
  return true;
}
