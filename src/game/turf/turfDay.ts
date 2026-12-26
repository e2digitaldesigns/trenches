import { CONNECTIONS } from '../config/connections';
import { CREW, SELLS } from '../config/crew';
import { placeById } from '../config/places';
import { RULES } from '../config/rules';
import { supplierOf } from '../config/suppliers';
import { CREW_PRICES, CREW_ROLL, TURF, rivalAt } from '../config/turf';
import { whoKnows } from '../crew/connections';
import { changeLoyalty } from '../crew/members';
import { beefRisk } from '../crew/beef';
import { exposure, guardsOf, guardsStop } from '../crew/muscle';
import { money, rangeText } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { RUSK } from '../config/rusk';
import { changeRespect } from '../respect';
import { lying, warnChance } from '../rusk/rusk';
import { isMeeting } from '../sitDowns/trip';
import { between, chance, pick, spread } from '../rng';
import { isEndless } from '../selectors';
import { countSales } from '../suppliers/sales';
import { marketPrice } from '../supplyDemand';
import type { GameState, GoodId, PlaceId, Runner, Turf } from '../types';
import { backupRange } from './guess';
import { informantDay } from './informantDay';
import { addReport } from './reports';
import { sourcesDay } from './sources';
import { streetTalkDay } from './streetMoney';
import { reachOdds } from './turf';

const PLACES: readonly PlaceId[] = ['harlem', 'park', 'midtown', 'brooklyn', 'coney'];

/** What the other crews do each day. */
export function turfDay(s: GameState) {
  if (!isEndless(s) || s.stage === 'street') return;
  for (const place of PLACES) {
    const turf = s.turf[place];
    if (!turf) continue;
    endDeals(s, turf);
    closeBooks(s, turf);
    streetTalkDay(s, place, turf);
    sourcesDay(s, place, turf);
    informantDay(s, place, turf);
    const runners = s.crew.filter(r => r.post?.place === place && r.post.stock > 0);
    if (turf.status === 'quiet' && runners.length && !s.pending.some(p => p.type === 'turf')) s.pending.push({ type: 'turf', place });
    // Nobody shoots while your consigliere is at the table.
    const cameAlready = getEven(s, place, turf);
    if (s.over) return;
    if (turf.status === 'war') {
      callHelp(s, place, turf);
      if (!isMeeting(s, place)) {
        for (const r of runners) warHit(s, place, r);
        if (!cameAlready) comeForYou(s, place, turf);
        if (s.over) return;
      }
    }
    if (turf.status === 'joined') joinedDay(s, place, turf);
    growCrew(s, turf);
  }
}

/** What your consigliere got you doesn't last forever. */
function endDeals(s: GameState, turf: Turf) {
  if (turf.cutDeal && s.day > turf.cutDeal.until) delete turf.cutDeal;
  if (turf.joinDeal && s.day > turf.joinDeal.until) delete turf.joinDeal;
}

/** A war from before strength was hidden is over. You know what you saw on the last day, and it gets old like anything else. */
function closeBooks(s: GameState, turf: Turf) {
  if (!turf.open || turf.status === 'war') return;
  delete turf.open;
  addReport(turf, { from: 'fight', who: 'Your people saw it', day: s.day, about: s.day, strength: [turf.strength, turf.strength], backup: [turf.backup, turf.backup] });
}

/** A crew at war goes after one of your runners. */
function warHit(s: GameState, place: PlaceId, r: Runner) {
  const rival = rivalAt(place)!;
  if (!chance(s, TURF.warHit * rival.temper * (lying(s) ? RUSK.lies : 1) * beefRisk(s, [r, ...guardsOf(s, r.id)], place))) return;
  if (chance(s, warnChance(s))) {
    say(s, `Detective Rusk warned you that ${rival.crew} were coming for ${r.name}. ${r.name} stayed off the corner that night.`, 'good');
    return;
  }
  jump(s, rival.crew, r);
}

/** They catch a runner on a corner and take product, unless the guards stop it. */
function jump(s: GameState, crew: string, r: Runner) {
  const post = r.post!;
  const { place } = post;
  const units = Math.ceil(post.stock * spread(s, TURF.hitLoss));
  if (guardsStop(s, r.id, Math.round(units * marketPrice(s, post.good)), { place, outnumbered: true })) return;
  post.stock -= units;
  book(s, 'stolen', -Math.round(units * post.paid));
  changeLoyalty(r, TURF.hitLoyalty);
  changeRespect(s, -1, place);
  if (chance(s, TURF.hitStar)) s.stars = Math.min(RULES.maxStars, s.stars + 1);
  const line = `${crew} jumped ${r.name} in ${placeById(place).name.replace('The ', 'the ')} and took ${units} ${supplierOf(post.good).unit}.`;
  say(s, line, 'bad');
  s.notices.push({ type: 'turfHit', line });
}

/** They want what you want. Crews recover from a beating, then keep getting bigger, whatever you're doing. */
function growCrew(s: GameState, turf: Turf) {
  if (turf.status === 'gone' || s.day <= turf.jailedUntil) return;
  turf.slump = Math.max(0, turf.slump - TURF.slump.back);
  if (turf.strength < turf.start) {
    if (s.day % TURF.grow.back === 0) turf.strength++;
    return;
  }
  const { chance: odds, adds, rich: [least, most] } = TURF.hire;
  const usual = turf.strength * (CREW_ROLL.weekly[0] + CREW_ROLL.weekly[1]) / 2;
  if (!chance(s, odds * Math.min(most, Math.max(least, turf.weekly / usual)))) return;
  const added = between(s, adds[0], adds[1]);
  // More people sell more.
  turf.weekly = Math.round(turf.weekly * (1 + added / turf.strength));
  turf.strength += added;
}

/** A crew that's losing calls its supplier, who wants to keep a customer. */
function callHelp(s: GameState, place: PlaceId, turf: Turf) {
  const { boss, crew } = rivalAt(place)!;
  if (turf.helpOn === undefined) {
    if (turf.strength > turf.start * TURF.help.below) return;
    turf.helpOn = s.day + TURF.help.days;
    tell(s, 'turfHelp', `${boss} is losing, and called for help. Somebody supplies ${crew}, and they don't want to lose a customer. Their people get here on day ${turf.helpOn}.`);
  } else if (turf.help === undefined && s.day >= turf.helpOn) {
    turf.help = turf.backup;
    const sent = backupRange(turf);
    tell(s, 'turfHelp', `The supplier behind ${crew} sent people. ${sent ? `${turf.open ? "That's" : "You think that's"} ${rangeText(sent)} more strength. You` : "You don't know how many. You"} have to get through them first.`);
  }
}

/** At war they don't stay in their own borough. They come for you anywhere. */
function comeForYou(s: GameState, place: PlaceId, turf: Turf) {
  const heard = whoKnows(s, place).some(p => p.knows.leaks) ? CONNECTIONS.leaks : 1;
  if (chance(s, reachOdds(place, turf) * heard * (lying(s) ? RUSK.lies : 1))) strike(s, place);
}

/** They found out you roughed up one of their runners. They come for you once, even if you aren't at war. */
function getEven(s: GameState, place: PlaceId, turf: Turf): boolean {
  if (turf.angryOn === undefined || s.day < turf.angryOn || isMeeting(s, place)) return false;
  delete turf.angryOn;
  if (turf.status === 'gone' || turf.status === 'joined') return false;
  const { crew } = rivalAt(place)!;
  say(s, `${crew.charAt(0).toUpperCase()}${crew.slice(1)} found out who roughed up their runner.`, 'bad');
  strike(s, place);
  return true;
}

/** They go for a runner somewhere else, your stash or you. */
function strike(s: GameState, place: PlaceId) {
  const { crew } = rivalAt(place)!;
  if (chance(s, warnChance(s))) {
    say(s, `Detective Rusk warned you that ${crew} were coming for you. Everybody stayed inside that night.`, 'good');
    return;
  }
  somebodyTalked(s, place);
  const elsewhere = s.crew.filter(r => r.post && r.post.place !== place && r.post.stock > 0);
  const stocked = (Object.keys(s.stash) as GoodId[]).filter(good => s.stash[good] > 0);
  const targets: (() => void)[] = [() => attackYou(s, crew)];
  if (elsewhere.length) targets.push(() => jump(s, crew, pick(s, elsewhere)));
  if (stocked.length) targets.push(() => robStash(s, crew, pick(s, stocked)));
  pick(s, targets)();
}

/** They knew where to look, because somebody on your crew knows one of them. You don't hear who. */
function somebodyTalked(s: GameState, place: PlaceId) {
  const talkers = whoKnows(s, place).filter(p => p.knows.leaks);
  if (!talkers.length) return;
  const { crew } = rivalAt(place)!;
  const line = `Somebody on your crew knows one of ${crew}, and they've been hearing about you. They knew right where to look.`;
  say(s, line, 'bad');
  if (talkers.every(p => p.knows.told)) return;
  for (const p of talkers) p.knows.told = true;
  s.notices.push({ type: 'informant', title: 'Somebody has been talking', line: `${line} See who knows them in their profile, under Rivals.` });
}

function attackYou(s: GameState, crew: string) {
  const guarded = exposure(s, 'you', { outnumbered: true });
  const damage = Math.min(s.health, Math.round(between(s, ...TURF.reach.hurt) * guarded));
  s.health -= damage;
  if (!s.health) {
    s.pending = [];
    s.over = 'shot';
    say(s, `${crew} found you.`, 'bad');
    return;
  }
  tell(s, 'turfHit', `${crew} came for you. You lost ${damage} health.${guarded < 1 ? ' Your muscle kept it from being worse.' : ' Nobody was there to protect you.'}`);
}

/** Whoever guards you keeps an eye on the stash too. */
function robStash(s: GameState, crew: string, good: GoodId) {
  const units = Math.ceil(s.stash[good] * spread(s, TURF.reach.stashTaken));
  if (guardsStop(s, 'you', Math.round(units * marketPrice(s, good)), { outnumbered: true })) return;
  s.stash[good] -= units;
  book(s, 'stolen', -Math.round(units * s.stashPaid[good]));
  tell(s, 'turfHit', `${crew} broke into your stash and took ${units} ${supplierOf(good).unit}.`);
}

function tell(s: GameState, type: 'turfHit' | 'turfHelp', line: string) {
  say(s, line, 'bad');
  s.notices.push({ type, line });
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
  if (turf.strength < turf.start * TURF.buysFrom) return;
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
