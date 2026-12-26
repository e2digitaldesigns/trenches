import { SIT_DOWN, type Ask } from '../config/sitDowns';
import { say } from '../log';
import { chance } from '../rng';
import type { GameState, PlaceId, SitDownOffer, SitDownWho } from '../types';
import { asksOf } from './asks';
import { sitDownOdds } from './odds';
import { nameOf } from './people';
import { takeTerms } from './terms';
import { comeHome, isMeeting, refuse } from './trip';

/** Why you can't send anyone to see them today, or null if you can. */
export function cantSend(s: GameState, who: SitDownWho): string | null {
  const { away, homeUntil, refused } = s.sitDowns;
  if (!s.consigliere) return 'You need a consigliere';
  if (away) return isMeeting(s, who) ? `At the table until day ${away.backOn}` : 'Your consigliere is away';
  if (s.day < homeUntil) return `Needs to stay home until day ${homeUntil}`;
  const again = refused[who] ?? 0;
  if (s.day < again) return `Won't sit down again until day ${again}`;
  return null;
}

export function sendConsigliere(s: GameState, who: SitDownWho, ask: Ask): boolean {
  if (cantSend(s, who) || !asksOf(s, who).includes(ask)) return false;
  s.sitDowns.away = { who, ask, backOn: s.day + SIT_DOWN.away };
  s.tips = [];
  say(s, `${s.consigliere!.name} left to sit down with ${nameOf(who)}, and will be back on day ${s.sitDowns.away.backOn}.`);
  return true;
}

/** Halfway to a split is a smaller cut, which is no use if you already have one. */
const canMeetHalfway = (s: GameState, who: SitDownWho, ask: Ask) => ask !== 'split' || !s.turf[who as PlaceId]?.cutDeal;

/** Your consigliere comes home with an answer. */
export function sitDownDay(s: GameState) {
  const { away } = s.sitDowns;
  if (!away || !s.consigliere || s.day < away.backOn) return;
  const { who, ask } = away;
  const { name } = s.consigliere;
  comeHome(s);
  if (!asksOf(s, who).includes(ask)) {
    tell(s, true, `${name} is back`, `${name} is home. Things changed while they were gone, so there was nothing left to ask ${nameOf(who)} for.`);
    return;
  }
  if (chance(s, sitDownOdds(s, s.consigliere, who))) {
    if (ask === 'peace') s.pending.push({ type: 'sitDown', who, ask, size: 'full' });
    else tell(s, true, `${nameOf(who)} said yes`, `${name} is back with a deal. ${takeTerms(s, who, ask, 'full')}`);
  } else if (canMeetHalfway(s, who, ask) && chance(s, SIT_DOWN.halfway)) s.pending.push({ type: 'sitDown', who, ask, size: 'half' });
  else {
    refuse(s, who);
    tell(s, false, `${nameOf(who)} said no`, `${name} is home safe, with no deal. ${nameOf(who)} won't sit down again until day ${s.sitDowns.refused[who]}.`);
  }
}

/** Take what they offered, or turn it down. */
export function answerSitDown(s: GameState, { who, ask, size }: SitDownOffer, yes: boolean): boolean {
  if (yes) {
    // Something you answered first may have settled it already.
    const line = asksOf(s, who).includes(ask) ? takeTerms(s, who, ask, size) : null;
    if (!line) return false;
    say(s, line, 'good');
  } else {
    refuse(s, who);
    say(s, `You turned down ${nameOf(who)}'s offer. They won't sit down again until day ${s.sitDowns.refused[who]}.`);
  }
  s.pending.shift();
  return true;
}

/** You went after a crew while your consigliere was sitting with their boss. */
export function breakTalks(s: GameState, place: PlaceId) {
  if (!s.consigliere || !isMeeting(s, place)) return;
  comeHome(s);
  refuse(s, place, SIT_DOWN.betrayed);
  tell(s, false, 'The talks are off', `You hit ${nameOf(place)}'s people while ${s.consigliere.name} was sitting right there. ${s.consigliere.name} got home safe, and furious. ${nameOf(place)} won't sit down again until day ${s.sitDowns.refused[place]}.`);
}

function tell(s: GameState, good: boolean, title: string, line: string) {
  say(s, line, good ? 'good' : 'bad');
  s.notices.push({ type: 'sitDown', title, line });
}
