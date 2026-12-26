import { DIRTY_COP } from '../config/people';
import { placeById } from '../config/places';
import { RUSK } from '../config/rusk';
import { NEIGHBORS } from '../config/talkers';
import { SOURCES, STREET_MONEY, rivalAt } from '../config/turf';
import { rightOdds } from '../consigliere/advise';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { localRespect } from '../respect';
import { moveRusk } from '../rusk/rusk';
import { spend } from '../town/payments';
import type { Asked, GameState, PlaceId, Source, Turf } from '../types';
import { deliver, hear, hearIncome, someone } from './answers';
import { secondOpinion } from './secondOpinion';
import { canAsk, seriousOffer } from './streetMoney';
import { turfAt } from './turf';

export const SOURCE_ORDER: readonly Source[] = ['rusk', 'consigliere', 'hood'];

/** Whether you have this person to ask at all. The neighborhood is always there. */
export function hasSource(s: GameState, from: Source): boolean {
  if (from === 'rusk') return s.rusk.met && !s.rusk.dead;
  return from === 'hood' || !!s.consigliere;
}

/** What it costs to ask. Only Rusk charges, and not once he works for you. */
export const sourcePrice = (s: GameState, from: Source) => (from === 'rusk' && !s.rusk.owned ? Math.round(seriousOffer(s, 'crew') * SOURCES.rusk.price) : 0);

/** What your respect in their borough gets you, or undefined if nobody there would talk to you. */
export const hoodStep = (s: GameState, place: PlaceId) => SOURCES.hood.steps.filter(step => localRespect(s, place) >= step.from).pop();

/** The first day you can ask them about this crew. */
export const askAgainOn = (s: GameState, turf: Turf, from: Source) => (from === 'hood' ? turf.hoodAgain : s.sourceAgain?.[from]) ?? 0;

/** Whether you can ask them about this crew today. */
export function canAskSource(s: GameState, place: PlaceId, turf: Turf, from: Source): boolean {
  if (!canAsk(s, turf) || !hasSource(s, from) || turf.asked?.[from] || s.day < askAgainOn(s, turf, from)) return false;
  if (from === 'consigliere') return !s.sitDowns.away;
  return from === 'rusk' || !!hoodStep(s, place);
}

/** How good Rusk's word is today. Nothing tells you when he's lying. */
function ruskAnswer(s: GameState): Omit<Asked, 'due'> {
  const { half, friendly, cold, angry } = SOURCES.rusk;
  const { mood, owned } = s.rusk;
  const lying = !owned && mood < RUSK.angryAt;
  const truth = lying ? angry : owned || mood >= RUSK.startMood ? friendly : cold;
  return { who: DIRTY_COP, got: { half, incomeHalf: 0, truth }, backup: true, ...(lying ? { lying } : {}) };
}

function answerFrom(s: GameState, place: PlaceId, turf: Turf, from: Source): Omit<Asked, 'due'> {
  if (from === 'rusk') return ruskAnswer(s);
  if (from === 'consigliere') {
    const { half, incomeHalf } = SOURCES.consigliere;
    const opinion = secondOpinion(s, place, turf);
    return { who: s.consigliere!.name, got: { half, incomeHalf, truth: rightOdds(s.consigliere!) }, income: true, ...(opinion ? { opinion } : {}) };
  }
  const { half, incomeHalf, truth, income, backup } = hoodStep(s, place)!;
  const where = placeById(place).name.replace('The ', 'the ');
  return { who: someone(s, turf, NEIGHBORS.map(who => `${who} in ${where}`)), got: { half, incomeHalf, truth }, income, backup };
}

/** Ask somebody you know about a crew. They get back to you the next day. */
export function askSource(s: GameState, place: PlaceId, from: Source): boolean {
  const turf = turfAt(s, place);
  if (!turf || !SOURCE_ORDER.includes(from) || !canAskSource(s, place, turf, from)) return false;
  const cost = sourcePrice(s, from);
  if (!spend(s, cost)) return false;
  if (cost) book(s, 'turf', -cost);
  const asked = { ...answerFrom(s, place, turf, from), due: s.day + SOURCES.days };
  turf.asked = { ...turf.asked, [from]: asked };
  const again = s.day + SOURCES[from].wait;
  if (from === 'hood') turf.hoodAgain = again;
  else s.sourceAgain = { ...s.sourceAgain, [from]: again };
  if (from === 'rusk' && !s.rusk.owned) moveRusk(s, { leverage: SOURCES.rusk.leverage });
  const { crew } = rivalAt(place)!;
  say(s, from === 'hood' ? `You asked around ${placeById(place).name.replace('The ', 'the ')} about ${crew}. Somebody should talk by tomorrow.`
    : `You asked ${asked.who} about ${crew}${cost ? ` for ${money(cost)}` : ''}. You should hear back by tomorrow.`);
  return true;
}

/** You let him go, or Rusk is dead, before he got back to you. */
const gone = (s: GameState, from: Source, who: string) => !hasSource(s, from) || (from === 'consigliere' && s.consigliere!.name !== who);

/** Anyone you asked gets back to you. */
export function sourcesDay(s: GameState, place: PlaceId, turf: Turf) {
  for (const from of SOURCE_ORDER) {
    const asked = turf.asked?.[from];
    if (!asked || s.day < asked.due) continue;
    delete turf.asked![from];
    if (!canAsk(s, turf) || gone(s, from, asked.who)) continue;
    const { who, got, income, backup, lying, opinion } = asked;
    const miss = lying ? SOURCES.rusk.lie : STREET_MONEY.wrong;
    deliver(s, place, turf, {
      from, who, day: s.day, about: s.day,
      strength: hear(s, turf.strength, got, miss.strength, lying),
      ...(income ? { income: hearIncome(s, turf, got) } : {}),
      ...(backup ? { backup: hear(s, turf.backup, got, miss.backup, lying) } : {}),
      ...(opinion ? { opinion } : {}),
    });
  }
}
