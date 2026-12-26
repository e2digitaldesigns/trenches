import { THEIR_RUNNERS } from '../config/talkers';
import { RUNNERS, rivalAt } from '../config/turf';
import { guardsAround, stopShare } from '../crew/muscle';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance, pick } from '../rng';
import { spend } from '../town/payments';
import type { GameState, Guard, PlaceId, Turf } from '../types';
import { deliver, hearAll } from './answers';
import { canAsk, seriousOffer } from './streetMoney';
import { turfAt } from './turf';

/** The guard who's protecting your informant in a crew. */
export const watcher = (s: GameState, place: PlaceId): Guard | undefined => s.muscle.find(m => m.watching === place);

/** Chance a day that their boss finds out, with this guard on them or with nobody. */
export const caughtOdds = (place: PlaceId, guard?: Guard) => RUNNERS.caught * (guard ? 1 - stopShare(guard, place) : 1);

/** Whether you can send somebody to find one of their runners today. */
export const canFindRunner = (s: GameState, turf: Turf) => canAsk(s, turf) && !turf.looking && !turf.informant && s.day >= (turf.runnerAgain ?? 0);

/** What a runner wants each time. The same for every crew, so it tells you nothing. */
export const runnerPrice = (s: GameState) => Math.round(seriousOffer(s, 'crew') * RUNNERS.pay.price);

/** The first day they'll take your money again. */
export const payAgainOn = ({ informant }: Turf) => (informant?.talked === undefined ? 0 : informant.talked + RUNNERS.pay.wait);

/** With a guard on them they talk for nothing, so there's no reason to pay. */
export const canPayRunner = (s: GameState, place: PlaceId, turf: Turf) =>
  canAsk(s, turf) && !!turf.informant && turf.informant.paid === undefined && !watcher(s, place) && s.day >= payAgainOn(turf);

const around = (s: GameState, id: number) => guardsAround(s).find(g => g.id === id);

/** Send a guard to get one of their runners alone. They're gone for a day. */
export function findRunner(s: GameState, place: PlaceId, id: number): boolean {
  const turf = turfAt(s, place);
  const guard = around(s, id);
  if (!turf || !guard || !canFindRunner(s, turf)) return false;
  turf.looking = { guard: id, due: s.day + RUNNERS.days };
  guard.awayUntil = turf.looking.due;
  say(s, `${guard.name} went to find somebody who runs for ${rivalAt(place)!.crew}. Back tomorrow.`);
  return true;
}

/** Somebody who isn't already talking to you, and hasn't lately. */
export function newRunnerName(s: GameState, turf: Turf): string {
  const taken = [...Object.values(s.turf).map(t => t?.informant?.name), ...(turf.reports ?? []).map(r => r.who)];
  const fresh = THEIR_RUNNERS.filter(name => !taken.includes(name));
  return pick(s, fresh.length ? fresh : THEIR_RUNNERS);
}

export function payRunner(s: GameState, place: PlaceId): boolean {
  const turf = turfAt(s, place);
  const cost = runnerPrice(s);
  if (!turf || !canPayRunner(s, place, turf) || !spend(s, cost)) return false;
  book(s, 'turf', -cost);
  turf.informant!.paid = s.day + RUNNERS.days;
  say(s, `You paid ${turf.informant!.name} ${money(cost)} to talk about ${rivalAt(place)!.crew}. You should hear something by tomorrow.`);
  return true;
}

/** Put a guard on them. The guard leaves whoever they were with, and the runner talks for as long as they stay. */
export function protectRunner(s: GameState, place: PlaceId, id: number): boolean {
  const turf = turfAt(s, place);
  const guard = around(s, id);
  if (!turf?.informant || !guard || !canAsk(s, turf) || watcher(s, place)) return false;
  const { informant } = turf;
  Object.assign(guard, { guards: null, watching: place });
  informant.next = Math.max(s.day + 1, (informant.talked ?? -Infinity) + RUNNERS.protect.every);
  say(s, `${guard.name} is looking after ${informant.name} now, and can't guard anyone else.`);
  return true;
}

/** It's over between you and their runner, and nobody else there talks for a while. */
export function endInformant(s: GameState, place: PlaceId, turf: Turf) {
  const guard = watcher(s, place);
  if (guard) delete guard.watching;
  delete turf.informant;
  turf.runnerAgain = s.day + RUNNERS.wait;
}

/** Free and right away, but you won't be talking to them again. */
export function roughUpRunner(s: GameState, place: PlaceId): boolean {
  const turf = turfAt(s, place);
  if (!turf?.informant || !canAsk(s, turf) || watcher(s, place) || !guardsAround(s).length) return false;
  const { name } = turf.informant;
  endInformant(s, place, turf);
  say(s, `Your people roughed up ${name}.`);
  deliver(s, place, turf, { from: 'rough', who: name, day: s.day, about: s.day, ...hearAll(s, turf, RUNNERS.rough) });
  if (chance(s, RUNNERS.rough.foundOut)) turf.angryOn = s.day + 1;
  return true;
}

export function dropRunner(s: GameState, place: PlaceId): boolean {
  const turf = turfAt(s, place);
  if (!turf?.informant) return false;
  say(s, `You're done with ${turf.informant.name}.`);
  endInformant(s, place, turf);
  return true;
}
