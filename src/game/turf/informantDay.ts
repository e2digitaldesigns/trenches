import { CONNECTIONS, TIES } from '../config/connections';
import { RUNNERS, rivalAt } from '../config/turf';
import { findPerson, whoKnows } from '../crew/connections';
import { say } from '../log';
import { chance, spread } from '../rng';
import type { GameState, Informant, PlaceId, Turf } from '../types';
import { deliver, hearAll, hearLies } from './answers';
import { caughtOdds, endInformant, endTie, newRunnerName, runnerQuality, watcher } from './informants';
import { canAsk } from './streetMoney';

/** Whoever you sent comes back, their runner talks, and their boss may work out who it is. */
export function informantDay(s: GameState, place: PlaceId, turf: Turf) {
  if (!canAsk(s, turf)) {
    // They work for you now, or they're finished.
    if (turf.informant) endInformant(s, place, turf);
    delete turf.looking;
    return;
  }
  askAboutYou(s, place);
  if (turf.looking && s.day >= turf.looking.due) comeBack(s, place, turf);
  if (!turf.informant) return;
  if (turf.informant.through !== undefined && !findPerson(s, turf.informant.through)) {
    const { name } = turf.informant;
    endInformant(s, place, turf);
    tell(s, 'They stopped talking', `Whoever knew ${name} doesn't work for you anymore, so ${name} has nothing more to say.`, 'bad');
    return;
  }
  talk(s, place, turf, turf.informant);
  if (turf.informant.talked !== undefined && !turf.informant.fed) mightGetCaught(s, place, turf, turf.informant);
}

function tell(s: GameState, title: string, line: string, tone: 'good' | 'bad') {
  say(s, line, tone);
  s.notices.push({ type: 'informant', title, line });
}

/** It works both ways. Whoever your people know may start asking about you, and nothing tells you. */
function askAboutYou(s: GameState, place: PlaceId) {
  for (const { knows } of whoKnows(s, place)) if (!knows.leaks && chance(s, TIES[knows.how].asks)) knows.leaks = true;
}

function comeBack(s: GameState, place: PlaceId, turf: Turf) {
  const guard = s.muscle.find(m => m.id === turf.looking!.guard);
  const { crew } = rivalAt(place)!;
  delete turf.looking;
  if (!guard) {
    say(s, `Whoever you sent to talk to ${crew} doesn't work for you anymore, so nobody came back.`, 'bad');
    return;
  }
  const name = newRunnerName(s, turf);
  turf.informant = { name };
  tell(s, 'Somebody to talk to', `${guard.name} got ${name} alone. ${name} runs a corner for ${crew}. You can pay them, protect them or rough them up. It's in the crew's profile, under Rivals.`, 'good');
}

/** They talk the day after you pay them, or every few days with a guard on them. */
function talk(s: GameState, place: PlaceId, turf: Turf, informant: Informant) {
  const guard = watcher(s, place);
  const paid = informant.paid !== undefined && s.day >= informant.paid;
  if (!paid && !(guard && s.day >= (informant.next ?? 0))) return;
  delete informant.paid;
  informant.talked = s.day;
  informant.next = s.day + RUNNERS.protect.every;
  const got = runnerQuality(paid ? 'pay' : 'protect', informant);
  const said = informant.fed ? hearLies(s, turf, got, informant.fed) : hearAll(s, turf, got);
  deliver(s, place, turf, { from: 'runner', who: informant.name, day: s.day, about: s.day, ...said }, paid ? 'crewTalk' : 'informantTalk');
}

/** He hurts them, or he keeps quiet and has them tell you what he wants you to hear. You only find out about the first one. */
function mightGetCaught(s: GameState, place: PlaceId, turf: Turf, informant: Informant) {
  const guard = watcher(s, place);
  if (!chance(s, caughtOdds(place, guard))) return;
  if (chance(s, RUNNERS.fed)) {
    const { strength, income, backup } = RUNNERS.fake;
    informant.fed = { strength: spread(s, strength), income: spread(s, income), backup: spread(s, backup) };
    // He has them asking about you, too.
    const person = informant.through === undefined ? undefined : findPerson(s, informant.through);
    if (person?.knows) person.knows.leaks = true;
    return;
  }
  const { name, through } = informant;
  const { boss } = rivalAt(place)!;
  const end = chance(s, RUNNERS.killed) ? `They found ${name}'s body this morning.` : `${name} is in the hospital, and won't say another word.`;
  endInformant(s, place, turf);
  if (through !== undefined) endTie(s, through, CONNECTIONS.loyalty.hurt);
  tell(s, 'They got caught', `${boss} found out ${name} was talking to you. ${end}${guard ? ` ${guard.name} couldn't stop it, and needs somebody else to guard.` : ''}`, 'bad');
}
