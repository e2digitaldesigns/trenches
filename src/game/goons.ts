import { GOODS } from './config/goods';
import { GOONS as G } from './config/goons';
import { SHARK_SHORT } from './config/people';
import { endEncounter, playerHits, takeFire } from './combat';
import { money } from './format';
import { STU } from './config/stu';
import { chance } from './rng';
import { changeStu, goonMood } from './stu';
import { crewStock } from './selectors';
import type { GameState, GoonEncounter } from './types';

/** Big debts bring them out. A grudge keeps them coming until the debt is fully paid. */
export function goonChance(s: GameState): number {
  if (!s.debt || s.day <= s.graceUntil) return 0;
  const owed = s.debt >= G.start ? Math.min(G.max, G.base + G.perDouble * Math.log2(s.debt / G.start)) : 0;
  return (owed + s.grudge * G.perGrudge) * goonMood(s);
}

export function meetGoons(s: GameState): boolean {
  if (!chance(s, goonChance(s))) return false;
  s.pending.push({ type: 'goons', count: Math.min(4, 2 + Math.floor(s.grudge / 2)), note: '', fired: false });
  return true;
}

/** Cash they can take without wiping you out. Product counts at its usual low price, on you or stashed. */
function takeable(s: GameState): number {
  const product = GOODS.reduce((sum, g) => sum + (s.bag[g.id] + s.stash[g.id]) * g.min, 0);
  const keep = Math.max(0, G.leave - s.bank - crewStock(s) - product);
  return Math.max(0, s.cash - keep);
}

export interface GoonQuote {
  due: number;
  /** What they would really take right now. */
  take: number;
  beating: number;
  blocked: '' | 'fired' | 'broke' | 'spared';
}

export function goonQuote(s: GameState, p: GoonEncounter): GoonQuote {
  const due = Math.round(s.debt * G.share);
  const take = Math.min(due, takeable(s));
  const size = Math.max(0, Math.min(1, (s.debt - G.start) / (G.hurtTop - G.start)));
  const beating = Math.round(G.hurtMin + (G.hurtMax - G.hurtMin) * size);
  return { due, take, beating, blocked: p.fired ? 'fired' : s.cash < due ? 'broke' : !take ? 'spared' : '' };
}

function collect(s: GameState, take: number) {
  s.cash -= take;
  s.debt -= take;
}

export function payGoons(s: GameState, p: GoonEncounter): boolean {
  const { take, blocked } = goonQuote(s, p);
  if (blocked) return false;
  collect(s, take);
  changeStu(s, STU.paidGoons);
  endEncounter(s, `You paid ${SHARK_SHORT}'s goons ${money(take)}. It came off your debt.`);
  return true;
}

export function runFromGoons(s: GameState, p: GoonEncounter): boolean {
  const { take, beating } = goonQuote(s, p);
  if (chance(s, G.escape - (p.count - 2) * 0.05)) {
    changeStu(s, STU.ranAway);
    endEncounter(s, `You gave ${SHARK_SHORT}'s goons the slip.`);
    return true;
  }
  const before = s.health;
  s.health = Math.max(1, s.health - beating); // a beating never kills: he wants his money
  s.record.beatings++;
  changeStu(s, STU.caught);
  collect(s, take);
  endEncounter(s, `${SHARK_SHORT}'s goons caught you. You lost ${before - s.health} health${take ? ` and ${money(take)}, which came off your debt` : ''}.`, 'bad');
  return true;
}

export function shootGoons(s: GameState, p: GoonEncounter): boolean {
  if (!s.guns) return false;
  if (!p.fired) {
    p.fired = true;
    s.record.goonFights++;
    s.grudge = Math.min(G.maxGrudge, s.grudge + 1);
    changeStu(s, STU.shot);
  }
  const landed = playerHits(s);
  if (landed) p.count--;
  if (!p.count) endEncounter(s, `You shot your way out. ${SHARK_SHORT} won't forget it.`);
  else p.note = `${landed ? 'One goon is out of the fight.' : 'You missed.'} ${takeFire(s, p.count, `${SHARK_SHORT}'s goons`)}`;
  return true;
}
