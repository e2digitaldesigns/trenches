import { GOODS } from './config/goods';
import { COP, DIRTY_COP } from './config/people';
import { RULES as R } from './config/rules';
import { endEncounter, playerHits, takeFire } from './combat';
import { calmer } from './estate/control';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { emptyBag } from './newGame';
import { hasPerk } from './perks';
import { between, chance } from './rng';
import { carried, isEndless } from './selectors';
import { removeFromBag } from './trade';
import { lawyerCut, lawyerOdds, pickLawyer, wonCase } from './crew/lawyer';
import { copHeat } from './town/town';
import { hasPull } from './town/causes';
import { CAUSE_TERMS } from './config/causes';
import { localRespect } from './respect';
import { clearsToday } from './rusk/rusk';
import type { CopEncounter, GameState, Lawyer } from './types';

/** Carrying product draws some attention. Every star adds more, even with an empty coat. */
export function copChance(s: GameState): number {
  const load = carried(s);
  return (load ? Math.min(R.copMax, R.copBase + load * R.copPerUnit) : 0) + s.stars * R.copPerStar;
}

const addStar = (s: GameState) => { s.stars = Math.min(R.maxStars, s.stars + 1); };
export const copName = (p: CopEncounter) => (p.dirty ? DIRTY_COP : COP);
const copsShoot = (s: GameState, p: CopEncounter) => takeFire(s, p.deputies + 1, copName(p));

export function meetCops(s: GameState): boolean {
  if (hasPerk(s, 'noCops') || clearsToday(s) || !chance(s, copChance(s) * calmer(s, s.at, 'cops') * copHeat(s))) return false;
  const dirty = !isEndless(s) && chance(s, R.dirtyCopShare);
  if (!dirty) s.record.copStops++;
  // In an endless game an empty coat is just a stop: he searches you, finds nothing and lets you go.
  if (isEndless(s) && !carried(s)) {
    say(s, `${COP} stopped you and went through your coat. It was empty, so he let you go, but he'll remember your face.`);
    s.notices.push({ type: 'copStop' });
    return true;
  }
  // In the 30 and 90-day games just being spotted makes you more wanted. In endless, running or shooting does.
  if (!isEndless(s)) addStar(s);
  const deputies = dirty ? 0 : between(s, 1, Math.min(5, 2 + Math.floor(s.day / 8)));
  s.pending.push({ type: 'cops', dirty, deputies, note: '', fired: false, refused: false });
  return true;
}

export function runFromCops(s: GameState, p: CopEncounter): boolean {
  // He saw your face, so running costs a star even if you get away. Once is enough.
  if (isEndless(s) && !p.ran) {
    p.ran = true;
    addStar(s);
  }
  if (chance(s, Math.max(0.35, 0.65 - p.deputies * 0.05))) endEncounter(s, `You lost ${copName(p)} in the crowd.`);
  else p.note = `They cut you off. ${copsShoot(s, p)}`;
  return true;
}

export function shootCops(s: GameState, p: CopEncounter): boolean {
  if (!s.guns) return false;
  if (!p.fired) {
    p.fired = true;
    s.record.copFights++;
    addStar(s);
  }
  if (!playerHits(s)) {
    p.note = `You missed. ${copsShoot(s, p)}`;
    return true;
  }
  s.record.copsDown++;
  if (p.deputies > 0) {
    p.deputies--;
    p.note = `One deputy is out of the fight. ${copsShoot(s, p)}`;
    return true;
  }
  const loot = between(s, 500, 1500) + s.day * 100;
  s.cash += loot;
  book(s, 'loot', loot);
  addStar(s);
  endEncounter(s, `${copName(p)} is down. You grabbed ${money(loot)} and ran.`);
  return true;
}

export interface BribeQuote {
  cost: number;
  /** Chance he says no. */
  refuse: number;
  blocked: '' | 'fired' | 'refused' | 'broke';
}

/** One try per chase, and only if you haven't fired a shot. */
export function bribeQuote(s: GameState, p: CopEncounter): BribeQuote {
  const street = (1 + p.deputies) * (R.bribeBase + R.bribePerDay * s.day) * (1 + R.bribePerStar * s.stars);
  const cost = Math.ceil((street + s.cash * R.bribeCashShare) / 50) * 50;
  const refuse = p.dirty ? 0 : R.bribeRefuse + R.bribeRefusePerStar * s.stars;
  return { cost, refuse, blocked: p.fired ? 'fired' : p.refused ? 'refused' : s.cash < cost ? 'broke' : '' };
}

export function bribeCops(s: GameState, p: CopEncounter): boolean {
  const { cost, refuse, blocked } = bribeQuote(s, p);
  if (blocked) return false;
  if (chance(s, refuse)) {
    p.refused = true;
    p.note = `${copName(p)} won't take your money. ${copsShoot(s, p)}`;
    return true;
  }
  s.cash -= cost;
  book(s, 'law', -cost);
  s.record.bribesPaid += cost;
  const lost = p.dirty ? Math.min(R.dirtyCopStars, s.stars) : 0;
  s.stars -= lost;
  const favor = lost ? `made ${lost} star${lost > 1 ? 's' : ''} disappear` : 'looked the other way';
  endEncounter(s, `${copName(p)} took ${money(cost)} and ${favor}.`);
  return true;
}

/** Your lawyer's chance of beating the case. A little product is easy to beat. A coat full of it is not. */
export function caseOdds(s: GameState, lawyer: Lawyer): number {
  const load = carried(s);
  const size = load <= 10 ? 0.25 : load <= 50 ? 0.1 : load <= 200 ? 0 : -0.15;
  return Math.max(0.05, Math.min(0.95, lawyerOdds(lawyer) + size));
}

/** Let them take you in and have your lawyer fight it. Win and you keep everything, minus the lawyer's cut. */
export function callLawyer(s: GameState, p: CopEncounter, id?: number): boolean {
  const lawyer = pickLawyer(s, id);
  if (!isEndless(s) || !lawyer || p.fired || !carried(s)) return false;
  s.pending.shift();
  if (!chance(s, caseOdds(s, lawyer))) {
    say(s, `${lawyer.name} couldn't beat the case.`, 'bad');
    giveUp(s);
    return true;
  }
  wonCase(s, lawyer);
  const value = GOODS.reduce((sum, g) => sum + s.bag[g.id] * (s.prices[g.id] ?? s.paid[g.id]), 0);
  const cut = Math.min(s.cash, lawyerCut(lawyer, value));
  s.cash -= cut;
  book(s, 'law', -cut);
  say(s, `They took you in, and ${lawyer.name} had you out by morning. Charges dropped, and you kept your coat.${cut ? ` The fee was ${money(cut)}.` : ''}`, 'good');
  return true;
}

/** Your chance of talking your way out. Respect in this borough helps, stars hurt. */
export function talkOdds(s: GameState): number {
  return Math.max(0.05, Math.min(0.9, 0.25 + localRespect(s) * 0.05 - s.stars * 0.05 - (carried(s) > 50 ? 0.1 : 0) + (hasPull(s) ? CAUSE_TERMS.pullTalk : 0)));
}

/** One try. Get it right and he lets you go with no star. Get it wrong and he writes you up, and the chase is on. */
export function talkToCops(s: GameState, p: CopEncounter): boolean {
  if (!isEndless(s) || p.fired || p.talked) return false;
  p.talked = true;
  if (chance(s, talkOdds(s))) {
    endEncounter(s, `You talked your way out. ${copName(p)} let you go with a warning.`);
    return true;
  }
  addStar(s);
  p.note = `${copName(p)} didn't buy it, and wrote you up. ${copsShoot(s, p)}`;
  return true;
}

export function surrender(s: GameState, p: CopEncounter): boolean {
  s.pending.shift();
  if (p.dirty) letSearch(s);
  else giveUp(s);
  return true;
}

function giveUp(s: GameState) {
  const lost = Math.round(s.cash * 0.25);
  s.cash -= lost;
  book(s, 'law', -lost - GOODS.reduce((sum, g) => sum + Math.round(s.bag[g.id] * s.paid[g.id]), 0));
  s.bag = emptyBag();
  s.paid = emptyBag();
  say(s, `You gave up. They took everything in your coat and ${money(lost)}.`, 'bad');
}

/** The dirty cop skims half your product. With an empty coat, he takes cash. */
function letSearch(s: GameState) {
  if (!carried(s)) {
    const lost = Math.round(s.cash * 0.25);
    s.cash -= lost;
    book(s, 'law', -lost);
    say(s, `${DIRTY_COP} found no product, so he took ${money(lost)}.`, 'bad');
    return;
  }
  let taken = 0;
  for (const g of GOODS) {
    const n = Math.ceil(s.bag[g.id] / 2);
    book(s, 'law', -Math.round(n * s.paid[g.id]));
    removeFromBag(s, g.id, n);
    taken += n;
  }
  say(s, `${DIRTY_COP} helped himself to ${taken} of what you were carrying.`, 'bad');
}
