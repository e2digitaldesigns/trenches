import { CORNERS, CREW } from '../config/crew';
import { RULES } from '../config/rules';
import { money } from '../format';
import { say } from '../log';
import { chance } from '../rng';
import type { Arrest, GameState, Runner } from '../types';
import { changeLoyalty, findRunner, lieutenant, removeRunner } from './members';

/** Chance of getting picked up on any one day. */
export function arrestChance(s: GameState, r: Runner): number {
  if (!r.post) return 0;
  return (r.heat * CREW.arrestPerHeat + s.stars * CREW.arrestPerStar) * CORNERS[r.post.place].heat;
}

const bailFor = (s: GameState, r: Runner) => r.skill * (CREW.bailPerSkill + CREW.bailPerDay * s.day);

export function checkArrest(s: GameState, r: Runner) {
  if (!r.post || !chance(s, arrestChance(s, r))) return;
  const seized = Math.round(r.post.budget * CREW.seized);
  r.post.budget -= seized;
  say(s, `${r.name} got arrested. The cops kept ${money(seized)}.`, 'bad');
  const bail = bailFor(s, r);
  const boss = lieutenant(s);
  if (boss && s.cash >= bail) {
    payBail(s, r, bail);
    say(s, `${boss.name} bailed ${r.name} out for ${money(bail)}.`);
  } else s.pending.push({ type: 'arrest', runner: r.id, bail });
}

function payBail(s: GameState, r: Runner, bail: number) {
  s.cash -= bail;
  s.record.bailed++;
  changeLoyalty(r, CREW.loyalty.bail);
}

export function answerArrest(s: GameState, { runner, bail }: Arrest, choice: 'bail' | 'leave'): boolean {
  const r = findRunner(s, runner);
  if (choice === 'bail' && s.cash < bail) return false;
  s.pending.shift();
  if (!r) return true;
  if (choice === 'bail') {
    payBail(s, r, bail);
    say(s, `You bailed ${r.name} out for ${money(bail)}. They won't forget it.`, 'good');
    return true;
  }
  s.record.abandoned++;
  const talks = chance(s, 1 - r.loyalty / 100);
  removeRunner(s, r);
  if (talks) s.stars = Math.min(RULES.maxStars, s.stars + 1);
  say(s, talks ? `You left ${r.name} in jail, and they talked. The cops know more about you now.` : `You left ${r.name} in jail. They kept quiet anyway.`, talks ? 'bad' : '');
  return true;
}
