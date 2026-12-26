import { DRIVERS } from '../config/drivers';
import { RATINGS } from '../config/ratings';
import { say } from '../log';
import type { GameState, Post, Runner } from '../types';
import { drop, type StopResult } from './deliveryStop';
import { stops } from './drivers';
import { improve } from './growth';
import { runners } from './members';
import { bagSize } from './posts';
import { fillBag } from './stock';

type Posted = Runner & { post: Post };

/** How full someone's bag is, from 0 to 1. */
const fullness = (s: GameState, r: Posted) => r.post.stock / bagSize(s, r, r.post);

/** Moves product from the stash to whoever needs it. Drivers see to their own borough first, then help wherever it's lowest. Someone working the Bronx picks up their own. */
export function deliver(s: GameState, idle?: number) {
  const waiting = runners(s)
    .filter((r): r is Posted => r.post !== null && r.id !== idle && fullness(s, { ...r, post: r.post }) < DRIVERS.refillBelow)
    .sort((a, b) => fullness(s, a) - fullness(s, b));
  const shifts = s.drivers.map(driver => ({ driver, left: stops(driver), results: [] as StopResult[] }));
  const theirs = (place: Post['place']) => shifts.find(x => x.driver.covers === place && x.left > 0);
  const visited: string[] = [];
  const isCovered = (r: Posted) => r.post.place !== 'bronx' && !!theirs(r.post.place);
  for (const r of [...waiting.filter(isCovered), ...waiting.filter(r => !isCovered(r))]) {
    if (!s.stash[r.post.good]) continue;
    if (r.post.place === 'bronx') {
      fillBag(s, r.post, bagSize(s, r, r.post));
      continue;
    }
    const shift = theirs(r.post.place) ?? shifts.find(x => x.left > 0);
    if (!shift) continue;
    shift.left--;
    const result = drop(s, shift.driver, r);
    shift.results.push(result);
    if (result !== 'lost') visited.push(r.name);
  }
  if (visited.length) say(s, `Your drivers stocked up ${visited.join(', ')}.`);
  for (const { driver, results } of shifts) if (results.length && results.every(x => x === 'clean')) improve(s, driver, RATINGS.growth.driver);
}
