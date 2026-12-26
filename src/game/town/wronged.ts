import { BODEGA, BODEGAS } from '../config/bodegas';
import { WRONGED, type Wrong } from '../config/wronged';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { between, chance } from '../rng';
import { moveRusk } from '../rusk/rusk';
import type { GameState, SetUp } from '../types';
import { changeTrust, trustOf } from './bodegaDeals';
import { bodegaAt, saveBodega } from './bodegas';
import { addStars, spend } from './payments';

export type MakeRight = 'bills' | 'gift';

/** You went after the wrong person. He's hurt, he's angry, and he's waiting to see what you do. */
export function wrongPerson(s: GameState, { place, day, loss }: SetUp, how: Wrong) {
  if (s.record.deadOwners?.includes(place)) return;
  s.town.wronged = { place, day, loss, how, until: s.day + between(s, WRONGED.waits[0], WRONGED.waits[1]) };
  s.notices.push({ type: 'wrongPerson', line: `Word gets back to you that ${BODEGAS[place]!.owner} never made that call. You can make it right under Action, but don't wait too long.` });
}

export function makeRightCost(s: GameState, how: MakeRight): number {
  const { wronged } = s.town;
  if (!wronged) return 0;
  const { share, min } = WRONGED.bills[wronged.how];
  return Math.round(Math.max(min, wronged.loss * share) / 100) * 100 * (how === 'gift' ? WRONGED.gift : 1);
}

/** Pay for the damage, or do better than that. Either way he's done being angry, and he might tell you who it really was. */
export function makeRight(s: GameState, how: MakeRight): boolean {
  const { wronged } = s.town;
  const cost = makeRightCost(s, how);
  if (!wronged || !spend(s, cost)) return false;
  book(s, 'gear', -cost);
  const { place, day, loss } = wronged;
  const { owner } = BODEGAS[place]!;
  const b = structuredClone(bodegaAt(s, place));
  changeTrust(b, Math.max(0, BODEGA.trustStart + (how === 'gift' ? WRONGED.giftTrust : 0) - trustOf(b)));
  saveBodega(s, b, place);
  s.town.wronged = undefined;
  // You can only chase one set-up at a time, and there's no going after a dead man.
  const tells = !s.town.setUp && !s.rusk.dead && chance(s, WRONGED.tells[how]);
  if (tells) s.town.setUp = { place, day, loss, culprit: 'rusk', suspect: 'rusk' };
  say(s, `You made it right with ${owner} for ${money(cost)}, and said you were sorry.${tells ? ` ${owner} owed you one after that, and gave you the real name: it was Detective Rusk.` : ''}`, 'good');
  return true;
}

/** You never showed up to make it right. */
export function wrongedDay(s: GameState) {
  const wronged = s.town?.wronged;
  if (!wronged || s.day < wronged.until) return;
  s.town.wronged = undefined;
  // Dead since, so there's nobody left to hold it against you.
  if (s.record.deadOwners?.includes(wronged.place)) return;
  const { owner } = BODEGAS[wronged.place]!;
  if (!chance(s, WRONGED.strikesBack)) {
    say(s, `${owner} never said a word about what you did, and never forgave it either.`);
    return;
  }
  const toCops = s.rusk.dead || s.rusk.owned || chance(s, 0.5);
  if (toCops) addStars(s, WRONGED.stars);
  else moveRusk(s, { mood: WRONGED.ruskMood });
  const line = toCops
    ? `You never made it right with ${owner}, so ${owner} told the cops who did it.`
    : `You never made it right with ${owner}, so ${owner} told Detective Rusk you're looking for whoever set you up. Rusk didn't like hearing it.`;
  say(s, line, 'bad');
  s.notices.push({ type: 'raid', line });
}
