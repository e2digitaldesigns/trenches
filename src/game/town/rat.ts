import { BODEGAS } from '../config/bodegas';
import { placeById } from '../config/places';
import { HURTS, RAT, type Hurt } from '../config/rat';
import { RULES } from '../config/rules';
import { strongest } from '../crew/muscle';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect } from '../respect';
import { chance } from '../rng';
import { isEndless, worth } from '../selectors';
import type { GameState, PlaceId } from '../types';
import { changeTrust } from './bodegaDeals';
import { giftScale } from '../gifts';
import { bodegaAt, saveBodega } from './bodegas';

export type RatMove =
  | { action: 'ask' }
  | { action: 'bounty'; amount: number }
  | { action: 'hurt'; how: Hurt }
  | { action: 'hitter' | 'tape' | 'drop' };

/** What a bounty worth taking seriously looks like. */
export const bountyAsk = (s: GameState) => Math.max(RAT.bountyMin, Math.round((s.town.setUp?.loss ?? 0) * RAT.bountyShare / 1000) * 1000);
/** Odds the right name comes back for this bounty. */
export const bountyTruth = (s: GameState, amount: number) => {
  const [low, high] = RAT.bountyTruth;
  // Well under a serious offer, people sell you whatever name gets them paid.
  return Math.min(high, low + (high - low) * Math.min(1, giftScale(amount, bountyAsk(s)) / 1.5));
};
export const askCost = (s: GameState) => Math.max(RAT.askMin, Math.round((s.town.setUp?.loss ?? 0) * RAT.askShare / 100) * 100);
export const hitterCost = (s: GameState) => Math.max(RAT.hitterMin, Math.round(worth(s) * RAT.hitterShare / 1000) * 1000);
/** Who the suspect is, in words. */
export const suspectName = (s: GameState) => {
  const setUp = s.town.setUp;
  if (!setUp?.suspect) return null;
  return setUp.suspect === 'rusk' ? 'Detective Rusk' : BODEGAS[setUp.place]!.owner;
};

function spend(s: GameState, n: number): boolean {
  if (s.cash + s.bank < n) return false;
  const fromCash = Math.min(s.cash, n);
  s.cash -= fromCash;
  s.bank -= n - fromCash;
  return true;
}

function payBack(s: GameState, share: number): number {
  const back = Math.round((s.town.setUp?.loss ?? 0) * share);
  if (back) {
    s.cash += back;
    book(s, 'law', back);
  }
  return back;
}

function addStars(s: GameState, n: number) {
  s.stars = Math.min(RULES.maxStars, s.stars + n);
}

/** Word spreads to every other bodega owner. */
function warnOthers(s: GameState, place: PlaceId, by: number) {
  if (!by) return;
  for (const other of Object.keys(s.town.bodegas ?? {}) as PlaceId[]) {
    if (other === place) continue;
    const b = structuredClone(bodegaAt(s, other));
    changeTrust(b, by);
    saveBodega(s, b, other);
  }
}

function killOwner(s: GameState, place: PlaceId) {
  s.record.kills = (s.record.kills ?? 0) + 1;
  s.record.deadOwners = [...(s.record.deadOwners ?? []), place];
  // Whatever he was holding is gone with him.
  const b = bodegaAt(s, place);
  book(s, 'stolen', -Math.round(Object.keys(b.stock).reduce((sum, id) => sum + b.stock[id as keyof typeof b.stock] * b.paid[id as keyof typeof b.paid], 0)));
  const bodegas = { ...s.town.bodegas };
  delete bodegas[place];
  s.town.bodegas = bodegas;
}

/** Finding out who tipped off narcotics, and settling it. */
export function settleSetUp(s: GameState, move: RatMove): boolean {
  const setUp = s.town.setUp;
  if (!isEndless(s) || !setUp) return false;
  const { owner } = BODEGAS[setUp.place]!;
  const where = placeById(setUp.place).name;

  if (move.action === 'ask' || move.action === 'bounty') {
    const cost = move.action === 'ask' ? askCost(s) : Math.round(move.amount);
    if (setUp.suspect || cost < 1 || !spend(s, cost)) return false;
    book(s, 'gear', -cost);
    const right = chance(s, move.action === 'ask' ? RAT.truth : bountyTruth(s, cost));
    if (move.action === 'bounty') {
      const serious = cost >= bountyAsk(s);
      if (serious) changeRespect(s, RAT.bountyRespect, setUp.place);
      say(s, `You put ${money(cost)} on the street for a name.${serious ? ' Everybody heard about it. You don\'t take a loss lying down.' : ''}`);
    }
    setUp.suspect = right ? setUp.culprit : setUp.culprit === 'rusk' ? 'owner' : 'rusk';
    say(s, setUp.suspect === 'rusk'
      ? 'Word is the tip came from a detective. Rusk knew when you would be there.'
      : `Word is ${owner} made a call the minute you walked into his store in ${where}.`);
    return true;
  }
  if (move.action === 'drop') {
    s.town.setUp = undefined;
    say(s, 'You let it go. The street noticed that too.', 'bad');
    changeRespect(s, -1, setUp.place);
    return true;
  }
  if (!setUp.suspect) return false;
  const right = setUp.suspect === setUp.culprit;
  const target = setUp.suspect === 'rusk' ? 'Rusk' : owner;

  if (move.action === 'tape') {
    if (setUp.suspect !== 'rusk' || s.rusk.dead || s.rusk.leverage < RAT.tapeLeverage) return false;
    const back = right ? payBack(s, RAT.tapeBack) : 0;
    if (right && s.rusk.pay > 0) s.rusk.freeWeeks = (s.rusk.freeWeeks ?? 0) + RAT.tapeFreeWeeks;
    s.town.setUp = undefined;
    say(s, right
      ? `You reminded Rusk about the tape. ${money(back)} found its way back to you, out of the evidence room${s.rusk.pay > 0 ? `, and he's working the next ${RAT.tapeFreeWeeks} paydays for free` : ''}.`
      : 'You leaned on Rusk with the tape. He swears it wasn\'t him, and for once he might be telling the truth.', right ? 'good' : '');
    return true;
  }

  if (move.action === 'hitter') {
    const cost = hitterCost(s);
    if (!spend(s, cost)) return false;
    book(s, 'law', -cost);
    s.record.kills = (s.record.kills ?? 0) + 1;
    const traced = chance(s, RAT.hitterTraced);
    if (setUp.suspect === 'rusk') {
      s.rusk.dead = true;
      s.rusk.pay = 0;
      if (traced) addStars(s, RAT.copKillStars);
    } else {
      killOwner(s, setUp.place);
      if (traced) addStars(s, 2);
    }
    // A dead cop scares people. A dead neighbor makes them hate you.
    changeRespect(s, setUp.suspect === 'rusk' ? 2 : HURTS.kill.respect, setUp.place);
    warnOthers(s, setUp.place, HURTS.kill.othersTrust);
    s.town.setUp = undefined;
    say(s, `A man from out of town took care of ${target} for ${money(cost)}. ${traced ? 'Somehow, it led back to you.' : 'Nobody can tie it to you.'}${right ? '' : ' The thing is, the street says it wasn\'t him.'}`, 'bad');
    return true;
  }

  // Your own muscle, on the bodega owner. You don't send muscle after a cop.
  const muscle = strongest(s);
  if (move.action !== 'hurt' || !muscle || setUp.suspect !== 'owner') return false;
  const hurt = HURTS[move.how];
  if (chance(s, hurt.starOdds)) addStars(s, hurt.stars);
  changeRespect(s, hurt.respect, setUp.place);
  warnOthers(s, setUp.place, hurt.othersTrust);
  let back = 0;
  if (move.how === 'kill') {
    killOwner(s, setUp.place);
    s.record.kills = (s.record.kills ?? 0) + 1;
  } else {
    back = right ? payBack(s, hurt.payback) : 0;
    const b = structuredClone(bodegaAt(s, setUp.place));
    changeTrust(b, hurt.trust);
    saveBodega(s, b, setUp.place);
  }
  s.record.beatings++;
  s.town.setUp = undefined;
  const done: Record<Hurt, string> = {
    scare: `${muscle.name} paid ${owner} a visit and scared him half to death.`,
    arm: `${muscle.name} broke ${owner}'s arm.`,
    hospital: `${muscle.name} put ${owner} in the hospital.`,
    kill: `${muscle.name} killed ${owner}. His bodega won't be holding anything for anyone now.`,
  };
  const paid = back ? ` He paid back ${money(back)} of what the tip cost you.` : '';
  say(s, `${done[move.how]}${paid}${right ? '' : ' Then you heard it wasn\'t him who made the call.'} The street got the message.`, 'bad');
  return true;
}
