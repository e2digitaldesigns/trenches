import { RATINGS } from '../config/ratings';
import { say } from '../log';
import type { GameState, Post, Runner } from '../types';
import { drop, type StopResult } from './deliveryStop';
import { stops } from './drivers';
import { improve } from './growth';
import { runners } from './members';
import { dailySales } from './posts';
import { stillNeeds, supply } from './stock';

type Posted = Runner & { post: Post };

/** How long what they're holding would last them. */
const daysLeft = (s: GameState, r: Posted) => r.post.stock / dailySales(s, r, r.post);

/**
 * Keeps runners supplied through the day, since they never carry much. `selling` is what each could sell today.
 * Drivers see to their own borough first, then help wherever it's lowest. Someone working the Bronx picks up their own.
 * Returns the ids of everyone who had all they needed.
 */
export function deliver(s: GameState, idle?: number, selling: ReadonlyMap<number, number> = new Map()): Set<number> {
  const needs = (r: Posted) => stillNeeds(r.post, selling.get(r.id) ?? 0);
  const waiting = runners(s)
    .filter((r): r is Posted => r.post !== null && r.id !== idle)
    .filter(r => needs(r) > 0)
    .sort((a, b) => daysLeft(s, a) - daysLeft(s, b));
  const shifts = s.drivers.map(driver => ({ driver, left: stops(driver), results: [] as StopResult[] }));
  const theirs = (place: Post['place']) => shifts.find(x => x.driver.covers === place && x.left > 0);
  const visited: string[] = [];
  const supplied = new Set(runners(s).filter(r => r.post && !waiting.some(w => w.id === r.id)).map(r => r.id));
  const isCovered = (r: Posted) => r.post.place !== 'bronx' && !!theirs(r.post.place);
  for (const r of [...waiting.filter(isCovered), ...waiting.filter(r => !isCovered(r))]) {
    const wanted = needs(r);
    const units = Math.min(s.stash[r.post.good], wanted);
    if (!units) continue;
    if (r.post.place === 'bronx') {
      supply(s, r.post, units);
      if (units === wanted) supplied.add(r.id);
      continue;
    }
    const shift = theirs(r.post.place) ?? shifts.find(x => x.left > 0);
    if (!shift) continue;
    shift.left--;
    const result = drop(s, shift.driver, r, units);
    shift.results.push(result);
    if (result === 'lost') continue;
    visited.push(r.name);
    if (units === wanted) supplied.add(r.id);
  }
  if (visited.length) say(s, `Your drivers kept ${visited.join(', ')} stocked.`);
  for (const { driver, results } of shifts) if (results.length && results.every(x => x === 'clean')) improve(s, driver, RATINGS.growth.driver);
  return supplied;
}
