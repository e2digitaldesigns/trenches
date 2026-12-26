import { CREW, SELLS } from '../config/crew';
import { placeById } from '../config/places';
import { RULES } from '../config/rules';
import { supplierOf } from '../config/suppliers';
import { CREW_PRICES, TURF, rivalAt } from '../config/turf';
import { changeLoyalty } from '../crew/members';
import { beefRisk } from '../crew/beef';
import { guardsOf, guardsStop } from '../crew/muscle';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { RUSK } from '../config/rusk';
import { changeRespect } from '../respect';
import { lying, warnChance } from '../rusk/rusk';
import { isMeeting } from '../sitDowns/trip';
import { chance, spread } from '../rng';
import { isEndless } from '../selectors';
import { countSales } from '../suppliers/sales';
import { marketPrice } from '../supplyDemand';
import type { GameState, PlaceId, Runner, Turf } from '../types';

const PLACES: readonly PlaceId[] = ['harlem', 'park', 'midtown', 'brooklyn', 'coney'];

/** What the other crews do each day. */
export function turfDay(s: GameState) {
  if (!isEndless(s) || s.stage === 'street') return;
  for (const place of PLACES) {
    const turf = s.turf[place];
    if (!turf) continue;
    endDeals(s, turf);
    const runners = s.crew.filter(r => r.post?.place === place && r.post.stock > 0);
    if (turf.status === 'quiet' && runners.length && !s.pending.some(p => p.type === 'turf')) s.pending.push({ type: 'turf', place });
    // Nobody shoots while your consigliere is at the table.
    if (turf.status === 'war' && !isMeeting(s, place)) for (const r of runners) warHit(s, place, r);
    if (turf.status === 'joined') joinedDay(s, place, turf);
  }
}

/** What your consigliere got you doesn't last forever. */
function endDeals(s: GameState, turf: Turf) {
  if (turf.cutDeal && s.day > turf.cutDeal.until) delete turf.cutDeal;
  if (turf.joinDeal && s.day > turf.joinDeal.until) delete turf.joinDeal;
}

/** A crew at war goes after one of your runners. */
function warHit(s: GameState, place: PlaceId, r: Runner) {
  const rival = rivalAt(place)!;
  const post = r.post!;
  if (!chance(s, TURF.warHit * rival.temper * (lying(s) ? RUSK.lies : 1) * beefRisk(s, [r, ...guardsOf(s, r.id)], place))) return;
  if (chance(s, warnChance(s))) {
    say(s, `Detective Rusk warned you that ${rival.crew} were coming for ${r.name}. ${r.name} stayed off the corner that night.`, 'good');
    return;
  }
  const units = Math.ceil(post.stock * spread(s, TURF.hitLoss));
  if (guardsStop(s, r.id, Math.round(units * marketPrice(s, post.good)), { place, outnumbered: true })) return;
  post.stock -= units;
  book(s, 'stolen', -Math.round(units * post.paid));
  changeLoyalty(r, TURF.hitLoyalty);
  changeRespect(s, -1, place);
  if (chance(s, TURF.hitStar)) s.stars = Math.min(RULES.maxStars, s.stars + 1);
  const line = `${rival.crew} jumped ${r.name} in ${placeById(place).name.replace('The ', 'the ')} and took ${units} ${supplierOf(post.good).unit}.`;
  say(s, line, 'bad');
  s.notices.push({ type: 'turfHit', line });
}

/** A crew that works for you buys from your stash, and might get picked up. */
function joinedDay(s: GameState, place: PlaceId, turf: Turf) {
  const rival = rivalAt(place)!;
  if (s.day <= turf.jailedUntil) return;
  if (chance(s, TURF.arrest + s.stars * TURF.arrestPerStar)) {
    arrested(s, place, turf);
    return;
  }
  const { share, loyalty } = CREW_PRICES[turf.price];
  turf.loyalty = Math.max(0, Math.min(100, turf.loyalty + loyalty));
  const { good } = rival;
  const want = Math.round(SELLS[good] * turf.strength * TURF.buysPer * (0.5 + turf.loyalty / 100) * spread(s, [1 - CREW.daySpread / 2, 1 + CREW.daySpread / 2]));
  const n = Math.min(s.stash[good], want);
  if (!n) return;
  const made = n * Math.round(marketPrice(s, good) * share);
  s.stash[good] -= n;
  s.cash += made;
  book(s, 'dealers', made - Math.round(n * s.stashPaid[good]));
  s.report.dealers += made;
  countSales(s, good, n, made);
  say(s, `${rival.boss} bought ${n} ${supplierOf(good).unit} from your stash for ${money(made)}.`, 'good');
}

/** Chance a boss who gets picked up gives you up. */
export const talkChance = (turf: Turf) => TURF.mostTalk * (1 - turf.loyalty / 100);

/** They don't owe you anything, so they might trade you for a lighter sentence. */
function arrested(s: GameState, place: PlaceId, turf: Turf) {
  const rival = rivalAt(place)!;
  turf.jailedUntil = s.day + TURF.jailDays;
  const talks = chance(s, talkChance(turf));
  if (talks) {
    s.stars = Math.min(RULES.maxStars, s.stars + TURF.talkStars);
    turf.loyalty = Math.max(0, turf.loyalty + TURF.loyalty.talked);
  }
  const line = talks
    ? `${rival.boss} got picked up and gave the cops your name for a lighter sentence. They know a lot more about you now. ${rival.crew} are out of business for ${TURF.jailDays} days.`
    : `${rival.boss} got picked up and kept your name out of it. ${rival.crew} are out of business for ${TURF.jailDays} days.`;
  say(s, line, talks ? 'bad' : '');
  s.notices.push({ type: 'crewArrest', line });
}
