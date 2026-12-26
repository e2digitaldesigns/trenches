import { RUSK } from '../config/rusk';
import { RUSK_DEAL } from '../config/ruskDeal';
import { RULES } from '../config/rules';
import { rivalAt } from '../config/turf';
import { changeLoyalty, removeRunner, runners } from '../crew/members';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance, pick } from '../rng';
import { worth } from '../selectors';
import { guessWeaker } from '../turf/guess';
import type { GameState, RuskMeeting } from '../types';
import { clearsToday, moveRusk, onPayroll, ruskPay } from './rusk';

/** Odds he doesn't find the wire. */
export function wireOdds(s: GameState): number {
  if (s.rusk.mood < RUSK.angryAt) return RUSK.wireOdds.angry;
  return onPayroll(s) ? RUSK.wireOdds.paid : RUSK.wireOdds.usual;
}

/** What a choice costs in cash, if anything. */
export function choiceCost(s: GameState, { scene }: RuskMeeting, choice: string): number {
  if (scene === 'double' && choice === 'payDouble') return s.rusk.pay * 2;
  if (scene === 'double' && choice === 'payUsual') return s.rusk.pay;
  if (scene === 'paperwork' && choice === 'pay') return Math.max(RUSK.payMin, ruskPay(worth(s)));
  if (scene === 'squeeze' && choice === 'pay') return Math.round(s.cash / 10);
  return 0;
}

/** Whether a choice can be picked right now. */
export function canChoose(s: GameState, meeting: RuskMeeting, choice: string): boolean {
  if (s.cash < choiceCost(s, meeting, choice)) return false;
  if (meeting.scene === 'promotion' && choice === 'ownRunner') return runners(s).length > 0;
  if ((meeting.scene === 'ratCrew' || (meeting.scene === 'promotion' && choice === 'rivalStash')) && (choice === 'giveUp' || choice === 'rivalStash')) return !!meeting.place;
  return true;
}

function spend(s: GameState, amount: number) {
  s.cash -= amount;
  book(s, 'law', -amount);
  s.record.bribesPaid += amount;
}

function weaken(s: GameState, meeting: RuskMeeting, by: number) {
  const turf = meeting.place && s.turf[meeting.place];
  if (!turf) return;
  turf.strength = Math.max(1, turf.strength - by);
  guessWeaker(s, turf, by);
}


/** A favor done for Rusk is worth something real: a payday he lets slide, and a star off your file. */
function favorDone(s: GameState): string {
  if (onPayroll(s)) s.rusk.freeWeeks = (s.rusk.freeWeeks ?? 0) + RUSK_DEAL.favorWeeks;
  const star = s.stars > 0;
  if (star) s.stars--;
  return `${onPayroll(s) ? ' He\'ll let next payday slide' : ''}${star ? `${onPayroll(s) ? ', and' : ' He'} took a star off your file` : ''}${onPayroll(s) || star ? '.' : ''}`;
}

/** Cops already waiting for you today turn around once he's on your side. */
function callOffCops(s: GameState) {
  const waiting = s.pending.length;
  s.pending = s.pending.filter(p => p.type !== 'cops');
  s.record.copStops -= waiting - s.pending.length;
}

export function answerRusk(s: GameState, meeting: RuskMeeting, choice: string): boolean {
  if (!canChoose(s, meeting, choice)) return false;
  const cost = choiceCost(s, meeting, choice);
  const crew = meeting.place ? rivalAt(meeting.place)!.crew : '';
  const { rusk } = s;
  let line: string;
  switch (`${meeting.scene}:${choice}`) {
    case 'intro:pay':
      rusk.pay = ruskPay(worth(s));
      moveRusk(s, { mood: 15, leverage: -10 });
      line = `Rusk is on your payroll for ${money(rusk.pay)} every ${RUSK.payEvery} days. He'll keep the heat off and tell you what he hears.`;
      break;
    case 'intro:info':
      moveRusk(s, { mood: 5, leverage: -5 });
      line = 'Rusk likes the sound of that. He\'ll be back to collect.';
      break;
    case 'intro:dumb':
      moveRusk(s, { mood: -15 });
      line = 'Rusk smiles like he\'s heard that before. He\'ll be around.';
      break;
    case 'double:payDouble': spend(s, cost); moveRusk(s, { mood: 10, leverage: -5 }); line = `You paid Rusk ${money(cost)}. His captain will stay busy.`; line += favorDone(s); break;
    case 'double:payUsual': spend(s, cost); moveRusk(s, { mood: -10 }); line = `You paid Rusk the usual ${money(cost)}. He didn't say thank you.`; break;
    case 'double:refuse': moveRusk(s, { mood: -20, leverage: 5 }); line = 'You told Rusk no. He wrote something down.'; break;
    case 'ratCrew:giveUp': weaken(s, meeting, 15); moveRusk(s, { mood: 10, leverage: -10 }); line = `You gave Rusk ${crew}. They're weaker now, and Rusk knows you snitch. He can use that against you.`; line += favorDone(s); break;
    case 'ratCrew:fakeName':
      if (chance(s, 0.6)) { line = 'You gave Rusk a fake name. He bought it, for now.'; }
      else { moveRusk(s, { mood: -25 }); line = 'You gave Rusk a fake name, and he figured it out by morning. He is not happy.'; }
      break;
    case 'ratCrew:refuse': moveRusk(s, { mood: -10, leverage: 5 }); line = "You told Rusk you don't rat. He respects it a little, and likes it less."; break;
    case 'holdBag:hold':
      moveRusk(s, { mood: 5, leverage: 15 });
      if (chance(s, 0.25)) s.stars = Math.min(RULES.maxStars, s.stars + 1);
      line = "You held Rusk's bag, and you looked inside. Evidence from three of his cases. Now you know something about him.";
      line += favorDone(s);
      break;
    case 'holdBag:refuse': moveRusk(s, { mood: -5 }); line = 'You told Rusk to hold his own bag.'; break;
    case 'wire:wear':
      if (chance(s, wireOdds(s))) { moveRusk(s, { leverage: 25 }); line = 'You got Rusk on tape, taking money and naming names. That tape is worth a lot.'; }
      else { moveRusk(s, { mood: -40 }); line = 'Rusk patted you down and found the wire. He walked out without a word.'; }
      break;
    case 'wire:skip': line = 'You met Rusk with nothing on you. Just coffee.'; break;
    case 'promotion:rivalStash': weaken(s, meeting, 20); moveRusk(s, { mood: 15, leverage: -10 }); line = `You gave Rusk ${crew}'s stash. He made the papers, and now he knows you're a snitch. That's one more thing he can hold over you.`; line += favorDone(s); break;
    case 'promotion:ownRunner': {
      const r = pick(s, runners(s));
      removeRunner(s, r);
      for (const other of s.crew) changeLoyalty(other, -10);
      moveRusk(s, { mood: 25, leverage: 5 });
      line = `You gave Rusk ${r.name}. He got his bust. Your crew noticed.`;
      line += favorDone(s);
      break;
    }
    case 'promotion:refuse': moveRusk(s, { mood: -10 }); line = 'You told Rusk to find his own bust.'; break;
    case 'paperwork:pay': spend(s, cost); rusk.coverUntil = s.day + 10; moveRusk(s, { mood: 5, leverage: 3 }); line = `You paid Rusk ${money(cost)}. Your runners are safer for the next 10 days.`; break;
    case 'paperwork:decline': moveRusk(s, { mood: -5 }); line = 'You passed. Keep an eye on your runners.'; break;
    case 'squeeze:pay': spend(s, cost); moveRusk(s, { mood: 10, leverage: -5 }); line = `You paid Rusk ${money(cost)}. He'll be back for more.`; break;
    case 'squeeze:refuse': moveRusk(s, { mood: -30, leverage: 10 }); line = 'You told Rusk no. He laughed, which was worse.'; break;
    case 'flip:own':
      Object.assign(rusk, { owned: true, pay: 0 });
      line = 'Rusk works for you now. No more payroll. He keeps the cops off your people and tells you the truth.';
      break;
    case 'flip:release': moveRusk(s, { leverage: -80, mood: 30 }); line = 'You let Rusk off the hook. He owes you, and he knows it.'; break;
    default: return false;
  }
  if (clearsToday(s)) callOffCops(s);
  s.pending.shift();
  say(s, line, 'good');
  if (!onPayroll(s) && meeting.scene === 'intro' && choice !== 'pay') rusk.nextMeet = s.day + RUSK.meetGap[0];
  return true;
}

/** Stop paying him, or start again. */
export function setRuskPay(s: GameState, paying: boolean): boolean {
  const { rusk } = s;
  if (!rusk.met || rusk.owned || rusk.dead || paying === onPayroll(s)) return false;
  if (paying) {
    rusk.pay = ruskPay(worth(s));
    moveRusk(s, { mood: 10 });
    say(s, `Rusk is back on your payroll for ${money(rusk.pay)} every ${RUSK.payEvery} days.`);
  } else {
    rusk.pay = 0;
    moveRusk(s, { mood: -20 });
    say(s, 'You stopped paying Rusk. He took it personally.', 'bad');
  }
  return true;
}

/** Makes up a missed payment. He gets back half of what missing it cost you. */
export function payRuskLate(s: GameState): boolean {
  const { rusk } = s;
  const owed = rusk.owed ?? 0;
  if (!owed || rusk.dead || s.cash + s.bank < owed) return false;
  const fromCash = Math.min(s.cash, owed);
  s.cash -= fromCash;
  s.bank -= owed - fromCash;
  book(s, 'law', -owed);
  s.record.bribesPaid += owed;
  rusk.owed = 0;
  moveRusk(s, { mood: 10, leverage: 2 });
  say(s, `You paid Detective Rusk the ${money(owed)} you owed him. Late, but he took it.`);
  return true;
}

/** What it costs to smooth things over with an unhappy Rusk: a week's pay, or the least he'd take. */
export const makeUpCost = (s: GameState) => Math.max(RUSK.payMin, s.rusk.pay || ruskPay(worth(s)));

/** An envelope to get back on his good side. Only while he's unhappy with you. */
export function makeUpWithRusk(s: GameState): boolean {
  const { rusk } = s;
  const cost = makeUpCost(s);
  if (!rusk.met || rusk.owned || rusk.dead || rusk.mood >= RUSK.starMood || s.cash + s.bank < cost) return false;
  const fromCash = Math.min(s.cash, cost);
  s.cash -= fromCash;
  s.bank -= cost - fromCash;
  book(s, 'law', -cost);
  s.record.bribesPaid += cost;
  // One envelope settles it: he's back to neutral, and the button goes away.
  moveRusk(s, { mood: RUSK.starMood - rusk.mood, leverage: 2 });
  say(s, `You slid Detective Rusk an envelope with ${money(cost)} in it. You're square with him again.`);
  return true;
}
