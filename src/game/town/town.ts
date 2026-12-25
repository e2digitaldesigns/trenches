import { PLACES, placeById } from '../config/places';
import { COP } from '../config/people';
import { RULES } from '../config/rules';
import { TOWN, spotsIn, type SpotId } from '../config/town';
import { RIVALS } from '../config/turf';
import { passDay } from '../day';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect } from '../respect';
import { pick } from '../rng';
import { meetRusk } from '../rusk/ruskDay';
import { isEndless, room, worth } from '../selectors';
import type { GameState } from '../types';

export const newTown = (): GameState['town'] => ({ toughness: 0, hotspot: null, churchAgain: 0 });

export const trainCost = (s: GameState) => TOWN.trainPer * (s.town.toughness + 1);
export const churchCost = (s: GameState) => Math.max(TOWN.churchMin, Math.round((worth(s) * TOWN.churchShare) / 100) * 100);

/** How much likelier the cops are in a borough, given where Brannigan is working this week. */
export function copHeat(s: GameState): number {
  const spot = s.town.hotspot;
  if (!spot || s.day > spot.until) return 1;
  return spot.place === s.at ? TOWN.hot : TOWN.cool;
}

const isHere = (s: GameState, id: SpotId) => isEndless(s) && spotsIn(s.at).some(spot => spot.id === id);

function spend(s: GameState, cost: number, line: Parameters<typeof book>[1]) {
  s.cash -= cost;
  book(s, line, -cost);
}

/** Something you do at one of the places in a borough. */
export function visit(s: GameState, id: SpotId, action: string): boolean {
  if (!isHere(s, id)) return false;
  switch (`${id}:${action}`) {
    case 'gym:train': {
      const cost = trainCost(s);
      if (s.town.toughness >= TOWN.toughMax || s.cash < cost) return false;
      spend(s, cost, 'health');
      s.town.toughness++;
      passDay(s, { news: `You spent the day training at the gym for ${money(cost)}. Toughness is ${s.town.toughness} of ${TOWN.toughMax}.` });
      return true;
    }
    case 'pawn:buyGun':
      if (s.cash < TOWN.gunBuy || s.guns >= RULES.maxGuns || room(s) < RULES.gunSpace) return false;
      spend(s, TOWN.gunBuy, 'gear');
      s.guns++;
      say(s, `You bought a gun at the pawn shop for ${money(TOWN.gunBuy)}.`);
      return true;
    case 'pawn:sellGun':
      if (!s.guns) return false;
      s.guns--;
      s.cash += TOWN.gunSell;
      book(s, 'gear', TOWN.gunSell);
      say(s, `You pawned a gun for ${money(TOWN.gunSell)}.`);
      return true;
    case 'barber:gossip': {
      if (s.cash < TOWN.haircut) return false;
      spend(s, TOWN.haircut, 'gear');
      gossip(s);
      return true;
    }
    case 'diner:meet':
      return meetRusk(s);
    case 'church:give': {
      const cost = churchCost(s);
      if (s.day < s.town.churchAgain || s.cash < cost) return false;
      spend(s, cost, 'donations');
      s.record.donated += cost;
      s.town.churchAgain = s.day + TOWN.churchGap;
      changeRespect(s, 1, 'brooklyn');
      say(s, `You gave ${money(cost)} to St. Brendan's. Brooklyn noticed.`, 'good');
      return true;
    }
    default: return false;
  }
}

/** What you hear in the chair: where the cops are working, or which crew is weak. */
function gossip(s: GameState) {
  const crews = s.stage === 'street' ? [] : RIVALS.filter(r => ['paying', 'split', 'war', 'quiet'].includes(s.turf[r.place]?.status ?? ''));
  if (crews.length && s.day % 2 === 0) {
    const weakest = [...crews].sort((a, b) => s.turf[a.place]!.strength - s.turf[b.place]!.strength)[0];
    say(s, `The barber says ${weakest.crew} in ${placeById(weakest.place).name} are hurting. Strength ${s.turf[weakest.place]!.strength}, the weakest crew in town.`, 'good');
    return;
  }
  const place = pick(s, PLACES).id;
  s.town.hotspot = { place, until: s.day + TOWN.hotDays };
  say(s, `The barber says ${COP} is working ${placeById(place).name} for the next ${TOWN.hotDays} days. Cops will be thicker there and thinner everywhere else.`, 'good');
}
