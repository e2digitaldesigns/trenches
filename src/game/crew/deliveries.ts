import { DRIVERS } from '../config/drivers';
import { supplierOf } from '../config/suppliers';
import { calmer } from '../estate/control';
import { say } from '../log';
import { robberyRate } from '../respect';
import { chance } from '../rng';
import { marketPrice } from '../supplyDemand';
import type { Driver, GameState, Post, Runner } from '../types';
import { stops } from './drivers';
import { runners } from './members';
import { bagSize } from './posts';
import { points } from './ratings';
import { stolenFrom } from './robberies';
import { addStock } from './stock';

type Posted = Runner & { post: Post };

/** How full someone's bag is, from 0 to 1. */
const fullness = (s: GameState, r: Posted) => r.post.stock / bagSize(s, r, r.post);

/** Moves product from the stash to whoever needs it most. Someone working the Bronx picks up their own. */
export function deliver(s: GameState, idle?: number) {
  const waiting = runners(s)
    .filter((r): r is Posted => r.post !== null && r.id !== idle && fullness(s, { ...r, post: r.post }) < DRIVERS.refillBelow)
    .sort((a, b) => fullness(s, a) - fullness(s, b));
  const left = new Map(s.drivers.map(d => [d, stops(d)]));
  const visited: string[] = [];
  for (const r of waiting) {
    if (!s.stash[r.post.good]) continue;
    if (r.post.place === 'bronx') {
      load(s, r);
      continue;
    }
    const driver = [...left].find(([, n]) => n > 0)?.[0];
    if (!driver) continue;
    left.set(driver, left.get(driver)! - 1);
    if (drop(s, driver, r)) visited.push(r.name);
  }
  if (visited.length) say(s, `Your drivers stocked up ${visited.join(', ')}.`);
}

const amountFor = (s: GameState, r: Posted) => Math.min(s.stash[r.post.good], bagSize(s, r, r.post) - r.post.stock);

function load(s: GameState, r: Posted) {
  const { good } = r.post;
  const n = amountFor(s, r);
  addStock(r.post, n, s.stashPaid[good]);
  s.stash[good] -= n;
}

/** One stop. Returns false if the car got robbed on the way. */
function drop(s: GameState, driver: Driver, r: Posted): boolean {
  const { good } = r.post;
  const units = amountFor(s, r);
  if (chance(s, DRIVERS.robbed * (1 - (points(driver.skill) - 1) * DRIVERS.saferPerSkill) * robberyRate(s, r.post.place) * calmer(s, r.post.place, 'robberies'))) {
    const cost = s.stashPaid[good];
    s.stash[good] -= units;
    if (stolenFrom(s, { type: 'robbery', victim: driver.id, to: r.id, lost: Math.round(units * marketPrice(s, good)), good, units, cost }, `Somebody robbed ${driver.name}'s car and took ${units} ${supplierOf(good).unit}.`)) return false;
    s.stash[good] += units; // the guards stopped it
  }
  load(s, r);
  return true;
}
