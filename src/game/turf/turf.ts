import { PLACES } from '../config/places';
import { CREW_ROLL, TURF, rivalAt } from '../config/turf';
import { guardsAround } from '../crew/muscle';
import { between, spread } from '../rng';
import type { GameState, Guard, PlaceId, Turf } from '../types';
import { might } from './might';

/** Every crew is different each game. It uses dice of its own, so the rest of a game plays out the same. */
export function newTurf(seed: number): GameState['turf'] {
  const dice = { rng: seed ^ 0x2f6e2b1 };
  const crew = (place: PlaceId) => fresh(dice, weeksFor(seed, place));
  return { harlem: crew('harlem'), park: crew('park'), midtown: crew('midtown'), brooklyn: crew('brooklyn'), coney: crew('coney') };
}

/** What a boss thinks he's worth, in weeks of what his crew makes. Always the same for the same game, so a save from before gets it too. */
export const weeksFor = (seed: number, place: PlaceId) =>
  spread({ rng: (seed ^ 0x51c3a97) + PLACES.findIndex(p => p.id === place) * 104729 }, TURF.worthWeeks);

function fresh(dice: { rng: number }, weeks: number): Turf {
  const strength = between(dice, ...CREW_ROLL.strength);
  const backup = between(dice, ...CREW_ROLL.backup);
  return {
    status: 'quiet', strength, start: strength, weekly: Math.round(strength * spread(dice, CREW_ROLL.weekly)), weeks, slump: 0, backup,
    loyalty: TURF.loyalty.start, price: 'fair', warred: false, jailedUntil: 0, nextHit: 0,
  };
}

export const turfAt = (s: GameState, place: PlaceId): Turf | undefined => s.turf[place];

/** What you'd be up against, with anyone their supplier sent. */
export const crewMight = ({ status, strength, help = 0 }: Turf) => strength + (status === 'war' ? help : 0);

/** Chance of winning a fight with a crew. Only the guards you send count. */
export function hitOdds(s: GameState, turf: Turf, guards: readonly Guard[] = guardsAround(s)): number {
  return winOdds(might(s, guards), crewMight(turf));
}

export const winOdds = (yours: number, theirs: number) => Math.min(TURF.bestOdds, yours / Math.max(1, yours + theirs));

/** Chance a crew at war comes after you on any day, outside their own borough. */
export const reachOdds = (place: PlaceId, turf: Turf, strength = crewMight(turf)) => (TURF.reach.base + strength * TURF.reach.perStrength) * rivalAt(place)!.temper;

/** How much your runner sells on someone else's corners, compared to normal. */
export function turfSales(s: GameState, place: PlaceId): number {
  switch (turfAt(s, place)?.status) {
    case 'split': return turfAt(s, place)?.easySplit ? TURF.easySplit : TURF.split;
    case 'war': return TURF.warSales;
    case 'gone':
    case 'joined': return TURF.ownSales;
    default: return 1;
  }
}

/** The boss's share of your sales, less anything your consigliere talked them out of. */
export const cutOf = (place: PlaceId, { cutDeal }: Turf) => rivalAt(place)!.toll * (1 - (cutDeal?.off ?? 0));

/** What the boss takes out of a runner's sales while you pay to work his corners. */
export const tollOn = (s: GameState, place: PlaceId, sales: number) => {
  const turf = turfAt(s, place);
  return turf?.status === 'paying' ? Math.round(sales * cutOf(place, turf)) : 0;
};

/** What a boss wants: his own number of weeks of what they're making now. Never their strength, or the price would give it away. */
const crewWorth = ({ weekly, weeks, slump }: Turf) => weekly * (1 - slump) * weeks;
const roundUp = (n: number) => Math.ceil(n / 1000) * 1000;

export const peacePrice = (turf: Turf) => roundUp(crewWorth(turf) * TURF.peaceShare);
export const joinPrice = (turf: Turf) => Math.round(roundUp(crewWorth(turf)) * (1 - (turf.joinDeal?.off ?? 0)));

/** You can ask a boss to work for you when you aren't at war. Whether he says yes is up to him. */
export const canAskToJoin = (s: GameState, turf: Turf) => (turf.status === 'paying' || turf.status === 'split') && s.day >= (turf.joinAgain ?? 0);
/** He only works for somebody at least as strong as he is. */
export const wouldJoin = (s: GameState, turf: Turf) => might(s) >= turf.strength;
