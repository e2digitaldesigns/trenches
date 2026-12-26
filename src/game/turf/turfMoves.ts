import { CREW_PRICES, TURF, rivalAt } from '../config/turf';
import { RULES } from '../config/rules';
import { placeById } from '../config/places';
import { guardsAround } from '../crew/muscle';
import { recall } from '../crew/posts';
import { steady } from '../crew/ratings';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect, scareThieves } from '../respect';
import { between, chance, pick } from '../rng';
import { breakTalks } from '../sitDowns/sitDown';
import type { GameState, PlaceId, Rent, TurfMeeting } from '../types';
import { canJoin, hitOdds, joinPrice, peacePrice, turfAt } from './turf';

export type TurfChoice = 'pay' | 'split' | 'refuse' | 'leave';

const where = (place: PlaceId) => placeById(place).name.replace('The ', 'the ');

/** The boss wants a word about your runner on his corners. */
export function answerTurf(s: GameState, meeting: TurfMeeting, choice: TurfChoice): boolean {
  const turf = turfAt(s, meeting.place);
  const rival = rivalAt(meeting.place);
  if (!turf || !rival) return false;
  if (choice === 'split' && !rival.splits) return false;
  switch (choice) {
    case 'pay':
      turf.status = 'paying';
      say(s, `${rival.boss} takes ${Math.round(rival.toll * 100)}% of what your runners sell in ${where(meeting.place)}. Nobody gets hurt.`);
      break;
    case 'split':
      turf.status = 'split';
      say(s, `You and ${rival.boss} split the corners in ${where(meeting.place)}. Fewer customers, but it's free.`);
      break;
    case 'refuse':
      goToWar(s, meeting.place);
      break;
    case 'leave':
      for (const r of s.crew.filter(r => r.post?.place === meeting.place)) recall(s, r.id);
      say(s, `You pulled your people out of ${where(meeting.place)}. ${rival.boss} will want a word if they come back.`);
  }
  s.pending.shift();
  return true;
}

function goToWar(s: GameState, place: PlaceId) {
  const turf = turfAt(s, place)!;
  turf.status = 'war';
  turf.warred = true;
  // Anything your consigliere worked out with them is off.
  delete turf.cutDeal;
  delete turf.joinDeal;
  delete turf.easySplit;
  delete turf.helpOn;
  delete turf.help;
  say(s, `You're at war with ${rivalAt(place)!.crew} in ${where(place)}. They'll undercut your runners there, and come for you and yours anywhere.`, 'bad');
}

/** Send guards after a crew. They're gone for a couple of days, it breaks any deal you had, and every hit brings the cops. */
export function hitCrew(s: GameState, place: PlaceId, ids?: readonly number[]): boolean {
  const turf = turfAt(s, place);
  const rival = rivalAt(place);
  if (!turf || !rival || turf.status === 'quiet' || turf.status === 'gone' || turf.status === 'joined' || s.day < turf.nextHit) return false;
  const around = guardsAround(s);
  const team = ids ? around.filter(g => ids.includes(g.id)) : around;
  if (ids && team.length !== ids.length) return false;
  if (turf.status !== 'war') goToWar(s, place);
  breakTalks(s, place);
  turf.nextHit = s.day + TURF.hitGap;
  s.record.crewHits++;
  s.stars = Math.min(RULES.maxStars, s.stars + TURF.hitStars);
  const won = chance(s, hitOdds(s, turf, team));
  for (const g of team) g.awayUntil = turf.nextHit;
  if (won) {
    // Their supplier's people take it first.
    const damage = between(s, TURF.hitDamage[0], TURF.hitDamage[1]);
    const blocked = Math.min(turf.help ?? 0, damage);
    if (blocked) turf.help! -= blocked;
    turf.strength = Math.max(0, turf.strength - (damage - blocked));
    changeRespect(s, 1, place);
    if (turf.strength > 0) say(s, `Your people hit ${rival.crew} hard. They're weaker now, and the cops heard every shot.`, 'good');
    else takeOver(s, place);
    return true;
  }
  // Someone with nerve holds their ground and walks out of there.
  const last = team.length ? pick(s, team) : null;
  const lost = last && chance(s, TURF.lostGuard * steady(last.nerve)) ? last : null;
  if (lost) s.muscle = s.muscle.filter(m => m !== lost);
  changeRespect(s, -1, place);
  say(s, `${rival.crew} saw you coming.${lost ? ` ${lost.name} didn't make it back.` : ' Your people got out, barely.'} ${placeById(place).name} thinks you're weak.`, 'bad');
  return true;
}

function takeOver(s: GameState, place: PlaceId) {
  const rival = rivalAt(place)!;
  turfAt(s, place)!.status = 'gone';
  s.record.crewsTaken++;
  changeRespect(s, 2, place);
  scareThieves(s);
  say(s, `${rival.crew} are finished, and ${rival.boss} left town. ${placeById(place).name} is yours.`, 'good');
}

export function makePeace(s: GameState, place: PlaceId): boolean {
  const turf = turfAt(s, place);
  if (turf?.status !== 'war') return false;
  const price = peacePrice(turf);
  if (s.cash < price) return false;
  s.cash -= price;
  book(s, 'turf', -price);
  turf.status = 'paying';
  say(s, `${rivalAt(place)!.boss} took ${money(price)} to stop the war. You still pay his cut to work his corners.`);
  return true;
}

/** Buy a crew into your organization. They sell for you and buy from you. */
export function bringIn(s: GameState, place: PlaceId): boolean {
  const turf = turfAt(s, place);
  if (!turf || !canJoin(s, turf)) return false;
  const price = joinPrice(turf);
  if (s.cash < price) return false;
  s.cash -= price;
  book(s, 'turf', -price);
  Object.assign(turf, { status: 'joined', loyalty: turf.warred ? TURF.loyalty.afterWar : TURF.loyalty.start });
  const rival = rivalAt(place)!;
  say(s, `${rival.boss} took ${money(price)} and works for you now. ${rival.crew} will buy their product from your stash.`, 'good');
  return true;
}

export function setCrewPrice(s: GameState, place: PlaceId, price: Rent): boolean {
  const turf = turfAt(s, place);
  if (turf?.status !== 'joined' || turf.price === price) return false;
  turf.price = price;
  say(s, `${rivalAt(place)!.boss} pays a ${CREW_PRICES[price].label.toLowerCase()} price now.`);
  return true;
}
