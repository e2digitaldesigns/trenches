import { MUSCLE } from './config/muscle';
import { RESPECT } from './config/respect';
import { RULES } from './config/rules';
import { changeLoyalty, findRunner, lieutenant } from './crew/members';
import { guardsOf, muscleCut, strongest } from './crew/muscle';
import { listNames, money } from './format';
import { book } from './ledger';
import { say } from './log';
import { changeRespect } from './respect';
import { between, chance } from './rng';
import type { GameState, Mugging, Robbery, Runner } from './types';

export type PaybackChoice = 'self' | 'crew' | 'letGo';

/** Someone you can send after a robber. */
export interface Enforcer {
  name: string;
  odds: number;
  /** Share of the money they keep if it works out. */
  cut: number;
  /** Set when it's one of the crew rather than hired muscle. */
  runner?: Runner;
}

/** Your strongest guard, or your most skilled runner. The one who got robbed isn't up to it. */
export function enforcer(s: GameState, robbery: Robbery): Enforcer | undefined {
  const boss = lieutenant(s) ? RESPECT.crewLieutenant : 0;
  const guard = strongest(s);
  if (guard) return { name: guard.name, cut: guard.strength * MUSCLE.cutPerStrength, odds: Math.min(RESPECT.topOdds, MUSCLE.paybackBase + guard.strength * MUSCLE.paybackPerStrength + boss) };
  const runner = s.crew.filter(r => r.id !== robbery.victim).sort((a, b) => b.skill - a.skill)[0];
  return runner && { name: runner.name, runner, cut: RESPECT.crewCut, odds: Math.min(RESPECT.topOdds, RESPECT.crewBase + runner.skill * RESPECT.crewPerSkill + boss) };
}

export const selfOdds = (s: GameState) => RESPECT.selfBase + s.guns * RESPECT.selfPerGun;

/** Odds of beating a mugger on the spot. */
export const fightOdds = (s: GameState) =>
  Math.min(RESPECT.topOdds, RESPECT.fightBase + s.guns * RESPECT.fightPerGun + guardsOf(s, 'you').reduce((sum, g) => sum + g.strength, 0) * RESPECT.fightPerStrength);

function drawAttention(s: GameState, odds: number): string {
  if (s.stars >= RULES.maxStars || !chance(s, odds)) return '';
  s.stars++;
  return ' The cops noticed.';
}

/** Puts the money back where it came from. */
function giveBack(s: GameState, { victim }: Robbery, amount: number) {
  const r = victim === null ? undefined : findRunner(s, victim);
  if (r) changeLoyalty(r, RESPECT.hadTheirBack);
  if (r?.post) r.post.budget += amount;
  else s.cash += amount;
  book(s, 'stolen', amount);
}

function report(s: GameState, won: boolean, line: string) {
  s.record.paybacks++;
  if (won) changeRespect(s, 1);
  s.notices.push({ type: 'payback', won, line });
  say(s, line, won ? 'good' : 'bad');
}

function goYourself(s: GameState, robbery: Robbery) {
  const won = chance(s, selfOdds(s));
  const noticed = s.guns ? drawAttention(s, RESPECT.selfStar) : '';
  if (won) {
    giveBack(s, robbery, robbery.lost);
    report(s, true, `You found who did it and got all ${money(robbery.lost)} back.${noticed}`);
    return;
  }
  report(s, false, `They were ready for you. You lost ${getHurt(s)} health and the money is gone.${noticed}`);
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
  const noticed = s.guns ? drawAttention(s, RESPECT.selfStar) : '';
  if (won) {
    const guards = guardsOf(s, 'you');
    const cut = muscleCut(guards, demand);
    s.cash -= cut;
    book(s, 'muscle', -cut);
    report(s, true, `You fought off a mugger and kept your ${money(demand)}. People saw it.${cut ? ` ${listNames(guards.map(g => g.name))} got ${money(cut)} of it for helping.` : ''}${noticed}`);
    return;
  }
  s.cash -= demand;
  book(s, 'stolen', -demand);
  report(s, false, `You fought a mugger and lost. They took ${money(demand)}, and you lost ${getHurt(s)} health.${noticed}`);
}

/** Sends someone after the robber. They keep a cut if it works out. */
export function sendCrew(s: GameState, robbery: Robbery, { name, odds, cut, runner }: Enforcer) {
  const won = chance(s, odds);
  const noticed = drawAttention(s, RESPECT.crewStar);
  if (won) {
    const back = Math.round(robbery.lost * (1 - cut));
    giveBack(s, robbery, back);
    report(s, true, `${name} found who did it and got ${money(back)} back, after a ${Math.round(cut * 100)}% cut.${noticed}`);
    return;
  }
  if (runner) changeLoyalty(runner, RESPECT.crewFailed);
  report(s, false, `${name} went after them and came back with nothing.${noticed}`);
}

function letGo(s: GameState, { victim }: Robbery) {
  const r = victim === null ? undefined : findRunner(s, victim);
  if (r) changeLoyalty(r, RESPECT.leftHanging);
  changeRespect(s, -1);
  say(s, `You let it go. ${r ? `${r.name} noticed, and so did the street.` : 'Word gets around that you\'re an easy target.'}`, 'bad');
}

export function answerRobbery(s: GameState, robbery: Robbery, choice: PaybackChoice): boolean {
  const helper = enforcer(s, robbery);
  if (choice === 'crew' && !helper) return false;
  s.pending.shift();
  if (choice === 'crew' && helper) sendCrew(s, robbery, helper);
  else if (choice === 'self') goYourself(s, robbery);
  else letGo(s, robbery);
  return true;
}
