import { RUSK_DEAL } from '../config/ruskDeal';
import { covers } from '../rusk/rusk';
import { CORNERS, CREW } from '../config/crew';
import { HOME } from '../config/home';
import { DIRTY, LEGAL } from '../config/legal';
import { DIRTY_COP } from '../config/people';
import { supplierOf, usualPrice } from '../config/suppliers';
import { RULES } from '../config/rules';
import { judgePrice, mayGetCaught } from '../court/dirty';
import { calmer } from '../estate/control';
import { money } from '../format';
import { payOut } from '../funds';
import { book } from '../ledger';
import { say } from '../log';
import { hasPerk } from '../perks';
import { chance } from '../rng';
import { ruskCover } from '../rusk/rusk';
import { hasPull } from '../town/causes';
import { CAUSE_TERMS } from '../config/causes';
import { isEndless } from '../selectors';
import type { Arrest, GameState, Lawyer, Runner } from '../types';
import { bestLawyer, isDirty, lawyerCut, lawyerOdds, pickLawyer, topConnections, wonCase } from './lawyer';
import { carelessness, points, steady } from './ratings';
import { returnStock } from './stock';
import { changeLoyalty, findRunner, lieutenant, removeRunner } from './members';

/** Chance of getting picked up on any one day. */
export function arrestChance(s: GameState, r: Runner): number {
  if (!r.post || hasPerk(s, 'noCops')) return 0;
  return (carelessness(r.smarts) * CREW.arrestPerHeat + s.stars * CREW.arrestPerStar) * CORNERS[r.post.place].heat * (r.home === r.post.place ? HOME.arrests : 1) * calmer(s, r.post.place, 'arrests') * ruskCover(s) * (hasPull(s, r.post.place) ? CAUSE_TERMS.pullArrests : 1);
}

const bailFor = (s: GameState, r: Runner) => Math.round(points(r.skill) * (CREW.bailPerSkill + CREW.bailPerDay * s.day) * (1 - LEGAL.bailOff * topConnections(s)));

/** A tip-off means they're coming no matter what. */
export function checkArrest(s: GameState, r: Runner, tipped = false) {
  if (!r.post || (!tipped && !chance(s, arrestChance(s, r)))) return;
  r.lastArrest = s.day;
  const { good, paid: cost } = r.post;
  const units = Math.ceil(r.post.stock * CREW.seized);
  r.post.stock -= units;
  book(s, 'law', -Math.round(units * cost));
  say(s, `${r.name} got arrested${units ? `, and the cops took ${units} ${supplierOf(good).unit}` : ''}.`, 'bad');
  const arrest: Arrest = { type: 'arrest', runner: r.id, bail: bailFor(s, r), seized: Math.round(units * usualPrice(good)), units, cost, lawyerTried: false };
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
function returnSeized(s: GameState, r: Runner, { seized, units, cost = 0 }: Arrest, cut = 0) {
  if (!units || !r.post) {
    const back = units ? 0 : seized - cut;
    s.cash += back;
    book(s, 'law', back);
    return;
  }
  const back = Math.round(units * (1 - cut / seized));
  returnStock(s, r.post, back, cost);
  book(s, 'law', Math.round(back * cost));
}

function freed(s: GameState, line: string) {
  s.notices.push({ type: 'freed', line });
  say(s, line, 'good');
}

/** One try per arrest. Returns true if the charges get dropped. */
function sendLawyer(s: GameState, arrest: Arrest, r: Runner, lawyer = bestLawyer(s)): boolean {
  if (!lawyer || arrest.lawyerTried) return false;
  arrest.lawyerTried = true;
  if (!chance(s, lawyerOdds(lawyer))) {
    say(s, `${lawyer.name} couldn't get ${r.name} off.`, 'bad');
    return false;
  }
  wonCase(s, lawyer);
  gotOff(s, arrest, r, lawyer, `${lawyer.name} got the charges against ${r.name} dropped.`);
  return true;
}

/** They're out, and the product comes back, minus the lawyer's cut. */
function gotOff(s: GameState, arrest: Arrest, r: Runner, lawyer: Lawyer, line: string) {
  const cut = lawyerCut(lawyer, arrest.seized);
  returnSeized(s, r, arrest, cut);
  changeLoyalty(r, LEGAL.winLoyalty);
  freed(s, `${line}${arrest.seized ? ` The cops gave back ${money(arrest.seized)} of product${cut ? `, and ${lawyer.name} kept ${money(cut)} of it` : ''}.` : ''}`);
}

/** What a judge wants to lose the paperwork. */
export const arrestJudgePrice = ({ bail }: Arrest) => judgePrice(bail, DIRTY.judgeBail);

/** What the dirty cop wants to make an arrest disappear. */
export const fixPrice = (s: GameState, { bail, seized }: Arrest) =>
  Math.ceil(((bail * LEGAL.fixBail + seized * LEGAL.fixSeized) * (1 + s.record.dirtyFavors * LEGAL.fixPerFavor) * (s.rusk.owned ? 0.5 : covers(s, 'fixes') ? 1 - RUSK_DEAL.fixOff : 1)) / 50) * 50;

/** In an endless game you can only call Rusk once you've met him, and while he's alive. */
export const canCallRusk = (s: GameState) => !isEndless(s) || (s.rusk.met && !s.rusk.dead);

function callDirtyCop(s: GameState, arrest: Arrest, r: Runner) {
  const price = fixPrice(s, arrest);
  s.cash -= price;
  book(s, 'law', -price);
  s.record.dirtyFavors++;
  s.stars = Math.max(0, s.stars - LEGAL.fixStars);
  returnSeized(s, r, arrest);
  changeLoyalty(r, LEGAL.fixLoyalty);
  freed(s, `${DIRTY_COP} took ${money(price)} and lost the paperwork. ${r.name} was never arrested${arrest.seized ? `, and your ${money(arrest.seized)} of product came back` : ''}. He'll remember this.`);
}

function leaveThem(s: GameState, r: Runner) {
  s.record.abandoned++;
  const talks = chance(s, (1 - r.loyalty / 100) * steady(r.nerve));
  removeRunner(s, r);
  if (talks) s.stars = Math.min(RULES.maxStars, s.stars + 1);
  say(s, talks ? `You left ${r.name} in jail, and they talked. The cops know more about you now.` : `You left ${r.name} in jail. They kept quiet anyway.`, talks ? 'bad' : '');
}

export type ArrestChoice = 'bail' | 'lawyer' | 'judge' | 'dirtyCop' | 'leave';

export function answerArrest(s: GameState, arrest: Arrest, choice: ArrestChoice, lawyerId?: number): boolean {
  const r = findRunner(s, arrest.runner);
  if (!r) {
    s.pending.shift();
    return true;
  }
  const lawyer = pickLawyer(s, lawyerId);
  switch (choice) {
    case 'judge':
      if (!lawyer || !isDirty(lawyer) || !payOut(s, arrestJudgePrice(arrest), 'law')) return false;
      changeLoyalty(r, LEGAL.winLoyalty);
      gotOff(s, arrest, r, lawyer, `${lawyer.name} paid off the judge, and ${r.name} walked out by lunch.`);
      s.pending.shift();
      mayGetCaught(s, lawyer);
      return true;
    case 'bail':
      if (s.cash < arrest.bail) return false;
      payBail(s, arrest, r);
      say(s, `You bailed ${r.name} out for ${money(arrest.bail)}. They won't forget it.`, 'good');
      break;
    case 'lawyer':
      if (!lawyer || arrest.lawyerTried) return false;
      if (!sendLawyer(s, arrest, r, lawyer)) return true; // still in jail, so you still have to choose
      break;
    case 'dirtyCop':
      if (s.cash < fixPrice(s, arrest) || !canCallRusk(s)) return false;
      callDirtyCop(s, arrest, r);
      break;
    case 'leave':
      leaveThem(s, r);
  }
  s.pending.shift();
  return true;
}
