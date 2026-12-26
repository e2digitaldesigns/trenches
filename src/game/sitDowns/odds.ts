import { SIT_DOWN as S, type Ask } from '../config/sitDowns';
import { rivalAt } from '../config/turf';
import { rightOdds } from '../consigliere/advise';
import { points } from '../crew/ratings';
import { roll } from '../rng';
import { stillDue } from '../suppliers/deal';
import { might } from '../turf/might';
import { crewMight } from '../turf/turf';
import type { Consigliere, GameState, GoodId, PlaceId, SitDownWho } from '../types';
import { isSupplier } from './people';

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** Chance they give your consigliere what you asked for. Players only hear what the consigliere thinks. */
export const sitDownOdds = (s: GameState, { skill }: Consigliere, who: SitDownWho) =>
  clamp(S.base + points(skill) * S.perSkill + (isSupplier(who) ? supplierMood(s, who) : bossMood(s, who)), S.worst, S.best);

function bossMood(s: GameState, place: PlaceId): number {
  const turf = s.turf[place]!;
  const edge = clamp(might(s) / Math.max(1, crewMight(turf)) - 1, -1, 1);
  return edge * S.strength + (turf.warred ? S.warred : 0) + (rivalAt(place)!.stubborn ? S.stubborn : 0);
}

function supplierMood(s: GameState, good: GoodId): number {
  const { war, deal } = s.supplies[good]!;
  if (war) return S.atWar;
  if (!deal) return 0;
  if (!stillDue(deal)) return S.goodCustomer;
  return deal.owed ? S.lateCustomer : 0;
}

export type Read = 'likely' | 'even' | 'unlikely';
const READS: readonly Read[] = ['likely', 'even', 'unlikely'];
const trueRead = (odds: number): Read => (odds >= S.likely ? 'likely' : odds < S.unlikely ? 'unlikely' : 'even');

/**
 * How your consigliere thinks it'll go. Wrong as often as the rest of their advice.
 * It uses dice of its own, so looking twice gives the same answer and doesn't change the run.
 */
export function readOn(s: GameState, adviser: Consigliere, who: SitDownWho, ask: Ask): Read {
  const truth = trueRead(sitDownOdds(s, adviser, who));
  const seed = `${adviser.id} ${adviser.since} ${s.sitDowns.homeUntil} ${who} ${ask}`;
  const dice = { rng: [...seed].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 7) };
  if (roll(dice) < rightOdds(adviser)) return truth;
  const wrong = READS.filter(read => read !== truth);
  return wrong[roll(dice) < 0.5 ? 0 : 1];
}
