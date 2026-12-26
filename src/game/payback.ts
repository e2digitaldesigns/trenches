import { MUSCLE } from './config/muscle';
import { RESPECT } from './config/respect';
import { TOWN } from './config/town';
import { RULES } from './config/rules';
import { supplierOf } from './config/suppliers';
import { findDriver } from './crew/drivers';
import { changeLoyalty, changeRep, findRunner, lieutenant } from './crew/members';
import { buildMuscle, calmOf, guardsOf, muscleCut, strengthAt, strongest } from './crew/muscle';
import { points, steady } from './crew/ratings';
import { backToStash, returnStock } from './crew/stock';
import { listNames, money } from './format';
import { book } from './ledger';
import { say } from './log';
import { changeRespect, placeOf, scareThieves } from './respect';
import { between, chance } from './rng';
import type { Caught, GameState, Guard, Mugging, Robbery, Runner } from './types';

export type PaybackChoice = 'self' | 'crew' | 'victim' | 'letGo';

/** Someone you can send after a robber. */
export interface Enforcer {
  name: string;
  odds: number;
  /** Share of what they get back that they keep. */
  cut: number;
  /** Set when it's one of the crew rather than hired muscle. */
  runner?: Runner;
  /** Set when it's hired muscle. */
  guard?: Guard;
}

const bossHelp = (s: GameState) => (lieutenant(s) ? RESPECT.crewLieutenant : 0);

/** Your strongest guard, or your most skilled runner. The one who got robbed isn't up to it. */
export function enforcer(s: GameState, robbery: Robbery): Enforcer | undefined {
  const guard = strongest(s);
  if (guard) return { name: guard.name, guard, cut: points(guard.strength) * MUSCLE.cutPerStrength, odds: Math.min(RESPECT.topOdds, MUSCLE.paybackBase + points(guard.strength) * MUSCLE.paybackPerStrength + bossHelp(s)) };
  const runner = s.crew.filter(r => r.id !== robbery.victim).sort((a, b) => b.skill - a.skill)[0];
  return runner && { name: runner.name, runner, cut: RESPECT.crewCut, odds: Math.min(RESPECT.topOdds, RESPECT.crewBase + points(runner.skill) * RESPECT.crewPerSkill + bossHelp(s)) };
}

/** The runner who got robbed, going to fix it themselves. Nobody pays them for that. */
export function victimEnforcer(s: GameState, { victim }: Robbery): Enforcer | undefined {
  const runner = victim === null ? undefined : findRunner(s, victim);
  return runner && { name: runner.name, runner, cut: 0, odds: Math.min(RESPECT.topOdds, RESPECT.victimBase + points(runner.skill) * RESPECT.victimPerSkill + runner.rep * RESPECT.victimPerRep) };
}

export const selfOdds = (s: GameState) => RESPECT.selfBase + s.guns * RESPECT.selfPerGun;

/** Odds of beating a mugger on the spot. */
export const fightOdds = (s: GameState) =>
  Math.min(RESPECT.topOdds, RESPECT.fightBase + s.town.toughness * TOWN.fightPerTough + s.guns * RESPECT.fightPerGun + guardsOf(s, 'you').reduce((sum, g) => sum + points(strengthAt(g, s.at)), 0) * RESPECT.fightPerStrength);

function drawAttention(s: GameState, odds: number): string {
  if (s.stars >= RULES.maxStars || !chance(s, odds)) return '';
  s.stars++;
  return ' The cops noticed.';
}

/** Puts what was taken back where it came from, minus a share for whoever got it. Returns a few words on what came back. */
function giveBack(s: GameState, { victim, to, lost, good, units, cost = 0 }: Robbery, cut: number): string {
  const r = victim === null ? undefined : findRunner(s, victim);
  if (r) changeLoyalty(r, RESPECT.hadTheirBack);
  if (!good || !units) {
    const back = Math.round(lost * (1 - cut));
    s.cash += back;
    book(s, 'stolen', back);
    return money(back);
  }
  const back = Math.round(units * (1 - cut));
  const holder = findRunner(s, to ?? victim ?? -1);
  if (holder?.post?.good === good) returnStock(s, holder.post, back, cost);
  else backToStash(s, good, back, cost);
  book(s, 'stolen', Math.round(back * cost));
  return `${back} ${supplierOf(good).unit}`;
}

function report(s: GameState, won: boolean, line: string) {
  s.record.paybacks++;
  s.notices.push({ type: 'payback', won, line });
  say(s, line, won ? 'good' : 'bad');
}

/** Nobody respects a crew that can't get its own product back. */
function lookWeak(s: GameState, { victim }: Robbery) {
  if (victim === null) return;
  const r = findRunner(s, victim);
  if (r) changeRep(r, -1);
  changeRespect(s, -1, placeOf(s, victim));
}

const weakLine = (s: GameState, { victim }: Robbery) => {
  if (victim === null) return '';
  const r = findRunner(s, victim);
  return r ? ` ${r.name}'s reputation took a hit, and so did yours.` : ' Your reputation took a hit.';
};

function goYourself(s: GameState, robbery: Robbery) {
  const won = chance(s, selfOdds(s));
  const noticed = s.guns ? drawAttention(s, RESPECT.selfStar) : '';
  if (won) {
    report(s, true, `You found who did it and got ${giveBack(s, robbery, 0)} back.${noticed}`);
    s.pending.unshift({ type: 'caught', victim: robbery.victim });
    return;
  }
  lookWeak(s, robbery);
  report(s, false, `They were ready for you. You lost ${getHurt(s)} health and came back with nothing.${weakLine(s, robbery)}${noticed}`);
}

/** Robbers want your money, not your life, so this never kills. Returns the health lost. */
function getHurt(s: GameState): number {
  const before = s.health;
  s.health = Math.max(1, s.health - between(s, ...RESPECT.hurt));
  return before - s.health;
}

export type MuggingChoice = 'fight' | 'handOver';

export function answerMugging(s: GameState, { demand }: Mugging, choice: MuggingChoice): boolean {
  s.pending.shift();
  if (choice === 'fight') fightBack(s, demand);
  else {
    s.cash -= demand;
    book(s, 'stolen', -demand);
    say(s, `You got mugged on the platform and lost ${money(demand)}.`, 'bad');
    s.pending.unshift({ type: 'robbery', victim: null, lost: demand });
  }
  return true;
}

function fightBack(s: GameState, demand: number) {
  const won = chance(s, fightOdds(s));
  const noticed = s.guns ? drawAttention(s, RESPECT.selfStar * steady(calmOf(guardsOf(s, 'you')))) : '';
  if (won) {
    const guards = guardsOf(s, 'you');
    const cut = muscleCut(guards, demand);
    s.cash -= cut;
    book(s, 'muscle', -cut);
    changeRespect(s, 1);
    report(s, true, `You fought off a mugger and kept your ${money(demand)}. People saw it.${cut ? ` ${listNames(guards.map(g => g.name))} got ${money(cut)} of it for helping.` : ''}${buildMuscle(guards)}${noticed}`);
    return;
  }
  s.cash -= demand;
  book(s, 'stolen', -demand);
  report(s, false, `You fought a mugger and lost. They took ${money(demand)}, and you lost ${getHurt(s)} health.${noticed}`);
}

/** Sends someone after the robber. They keep a cut if it works out. A lieutenant also decides what happens to the thief. */
export function sendCrew(s: GameState, robbery: Robbery, { name, odds, cut, runner, guard }: Enforcer, handled = false) {
  const won = chance(s, odds);
  const noticed = drawAttention(s, RESPECT.crewStar * (guard ? steady(guard.smarts) : 1));
  if (won) {
    report(s, true, `${name} found who did it and got ${giveBack(s, robbery, cut)} back${cut ? `, after a ${Math.round(cut * 100)}% cut` : ''}.${guard ? buildMuscle([guard]) : ''}${noticed}`);
    const caught: Caught = { type: 'caught', victim: robbery.victim };
    if (!handled) s.pending.unshift(caught);
    else if (s.stars < RESPECT.lieutenantCareful) makeExample(s, caught);
    return;
  }
  lookWeak(s, robbery);
  if (runner && runner.id !== robbery.victim) changeLoyalty(runner, RESPECT.crewFailed);
  report(s, false, `${name} went after them and came back with nothing.${weakLine(s, robbery)}${noticed}`);
}

function letGo(s: GameState, robbery: Robbery) {
  const r = robbery.victim === null ? undefined : findRunner(s, robbery.victim);
  if (r) changeLoyalty(r, RESPECT.leftHanging);
  if (robbery.victim === null) changeRespect(s, -1);
  else lookWeak(s, robbery);
  say(s, `You let it go.${robbery.victim === null ? " Word gets around that you're an easy target." : weakLine(s, robbery)}`, 'bad');
}

export function answerRobbery(s: GameState, robbery: Robbery, choice: PaybackChoice): boolean {
  const helper = choice === 'victim' ? victimEnforcer(s, robbery) : enforcer(s, robbery);
  if ((choice === 'crew' || choice === 'victim') && !helper) return false;
  s.pending.shift();
  if (choice === 'self') goYourself(s, robbery);
  else if (choice === 'letGo' || !helper) letGo(s, robbery);
  else sendCrew(s, robbery, helper);
  return true;
}

export type CaughtChoice = 'example' | 'letOff';

/** You have the thief. Everyone is waiting to hear what happens next. */
export function answerCaught(s: GameState, caught: Caught, choice: CaughtChoice): boolean {
  s.pending.shift();
  if (choice === 'example') makeExample(s, caught);
  else say(s, 'You got your things back and let the thief walk.');
  return true;
}

function makeExample(s: GameState, { victim }: Caught) {
  const r = victim === null ? undefined : findRunner(s, victim);
  if (r) changeRep(r, 1);
  changeRespect(s, 1, placeOf(s, victim));
  scareThieves(s);
  s.stars = Math.min(RULES.maxStars, s.stars + 1);
  s.record.examples++;
  say(s, `You made an example of the thief. Nobody will try to steal from you for ${RESPECT.scaredDays} days, but the cops heard about it too.`, 'good');
}

/** The name of whoever got robbed, or undefined if it was you. */
export const victimName = (s: GameState, victim: number | null) => (victim === null ? undefined : (findRunner(s, victim) ?? findDriver(s, victim))?.name);
