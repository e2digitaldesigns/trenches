import { CORNERS, CREW } from '../config/crew';
import { LEGAL } from '../config/legal';
import { DIRTY_COP } from '../config/people';
import { RULES } from '../config/rules';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { hasPerk } from '../perks';
import { chance } from '../rng';
import type { Arrest, GameState, Runner } from '../types';
import { lawyerCut, lawyerOdds } from './lawyer';
import { changeLoyalty, findRunner, lieutenant, removeRunner } from './members';

/** Chance of getting picked up on any one day. */
export function arrestChance(s: GameState, r: Runner): number {
  if (!r.post || hasPerk(s, 'noCops')) return 0;
  return (r.heat * CREW.arrestPerHeat + s.stars * CREW.arrestPerStar) * CORNERS[r.post.place].heat;
}

const bailFor = (s: GameState, r: Runner) => r.skill * (CREW.bailPerSkill + CREW.bailPerDay * s.day);

export function checkArrest(s: GameState, r: Runner) {
  if (!r.post || !chance(s, arrestChance(s, r))) return;
  const seized = Math.round(r.post.budget * CREW.seized);
  r.post.budget -= seized;
  book(s, 'law', -seized);
  say(s, `${r.name} got arrested. The cops kept ${money(seized)}.`, 'bad');
  const arrest: Arrest = { type: 'arrest', runner: r.id, bail: bailFor(s, r), seized, lawyerTried: false };
  if (!lieutenantHandles(s, arrest, r)) s.pending.push(arrest);
}

/** A lieutenant tries your lawyer first, then pays bail. Returns false if they need you. */
function lieutenantHandles(s: GameState, arrest: Arrest, r: Runner): boolean {
  const boss = lieutenant(s);
  if (!boss) return false;
  if (sendLawyer(s, arrest, r)) return true;
  if (s.cash < arrest.bail) return false;
  payBail(s, arrest, r);
  say(s, `${boss.name} bailed ${r.name} out for ${money(arrest.bail)}.`);
  return true;
}

function payBail(s: GameState, { bail }: Arrest, r: Runner) {
  s.cash -= bail;
  book(s, 'law', -bail);
  s.record.bailed++;
  changeLoyalty(r, CREW.loyalty.bail);
}

/** Puts seized money back to work. */
function returnSeized(s: GameState, r: Runner, seized: number) {
  if (r.post) r.post.budget += seized;
  else s.cash += seized;
  book(s, 'law', seized);
}

function freed(s: GameState, line: string) {
  s.notices.push({ type: 'freed', line });
  say(s, line, 'good');
}

/** One try per arrest. Returns true if the charges get dropped. */
function sendLawyer(s: GameState, arrest: Arrest, r: Runner): boolean {
  if (!s.lawyer || arrest.lawyerTried) return false;
  arrest.lawyerTried = true;
  if (!chance(s, lawyerOdds(s.lawyer))) {
    say(s, `${s.lawyer.name} couldn't get ${r.name} off.`, 'bad');
    return false;
  }
  const cut = lawyerCut(s.lawyer, arrest.seized);
  returnSeized(s, r, arrest.seized - cut);
  changeLoyalty(r, LEGAL.winLoyalty);
  freed(s, `${s.lawyer.name} got the charges against ${r.name} dropped. The cops gave back ${money(arrest.seized)}${cut ? `, and ${s.lawyer.name} kept ${money(cut)} of it` : ''}.`);
  return true;
}

/** What the dirty cop wants to make an arrest disappear. */
export const fixPrice = (s: GameState, { bail, seized }: Arrest) =>
  Math.ceil(((bail * LEGAL.fixBail + seized * LEGAL.fixSeized) * (1 + s.record.dirtyFavors * LEGAL.fixPerFavor)) / 50) * 50;

function callDirtyCop(s: GameState, arrest: Arrest, r: Runner) {
  const price = fixPrice(s, arrest);
  s.cash -= price;
  book(s, 'law', -price);
  s.record.dirtyFavors++;
  s.stars = Math.max(0, s.stars - LEGAL.fixStars);
  returnSeized(s, r, arrest.seized);
  changeLoyalty(r, LEGAL.fixLoyalty);
  freed(s, `${DIRTY_COP} took ${money(price)} and lost the paperwork. ${r.name} was never arrested, and your ${money(arrest.seized)} came back. He'll remember this.`);
}

function leaveThem(s: GameState, r: Runner) {
  s.record.abandoned++;
  const talks = chance(s, 1 - r.loyalty / 100);
  removeRunner(s, r);
  if (talks) s.stars = Math.min(RULES.maxStars, s.stars + 1);
  say(s, talks ? `You left ${r.name} in jail, and they talked. The cops know more about you now.` : `You left ${r.name} in jail. They kept quiet anyway.`, talks ? 'bad' : '');
}

export type ArrestChoice = 'bail' | 'lawyer' | 'dirtyCop' | 'leave';

export function answerArrest(s: GameState, arrest: Arrest, choice: ArrestChoice): boolean {
  const r = findRunner(s, arrest.runner);
  if (!r) {
    s.pending.shift();
    return true;
  }
  switch (choice) {
    case 'bail':
      if (s.cash < arrest.bail) return false;
      payBail(s, arrest, r);
      say(s, `You bailed ${r.name} out for ${money(arrest.bail)}. They won't forget it.`, 'good');
      break;
    case 'lawyer':
      if (!s.lawyer || arrest.lawyerTried) return false;
      if (!sendLawyer(s, arrest, r)) return true; // still in jail, so you still have to choose
      break;
    case 'dirtyCop':
      if (s.cash < fixPrice(s, arrest)) return false;
      callDirtyCop(s, arrest, r);
      break;
    case 'leave':
      leaveThem(s, r);
  }
  s.pending.shift();
  return true;
}
