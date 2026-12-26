import { TALKERS, WITNESSES } from '../config/talkers';
import { STREET_MONEY, rivalAt } from '../config/turf';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { between, chance, pick, spread } from '../rng';
import { isEndless, worth } from '../selectors';
import { spend } from '../town/payments';
import type { CrewReport, GameState, LossReason, LostFight, PlaceId, Range, StreetOffer, Turf } from '../types';
import { isKnown, look } from './guess';
import { addReport } from './reports';
import { reportLine } from './reportText';
import { turfAt } from './turf';

/** About the crew, or about why you lost to them. */
export type AskAbout = 'crew' | 'loss';

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const thousands = (n: number) => Math.round(n / 1000) * 1000;

/** What a serious offer looks like. */
export function seriousOffer(s: GameState, about: AskAbout): number {
  const [low, high] = STREET_MONEY.ask;
  const full = Math.min(high, Math.max(low, thousands(worth(s) * STREET_MONEY.share)));
  return about === 'loss' ? Math.round(full * STREET_MONEY.loss.price) : full;
}

/** Less than this and nobody talks. */
export const leastOffer = (s: GameState, about: AskAbout) => Math.round(seriousOffer(s, about) * STREET_MONEY.least);

/** What an offer of this size gets you. */
export function quality(size: number) {
  const { little, serious, top, most } = STREET_MONEY;
  const [from, to, share] = size <= 1 ? [little, serious, size] as const : [serious, top, Math.min(1, (size - 1) / (most - 1))] as const;
  return { half: Math.round(mix(from.half, to.half, share)), incomeHalf: mix(from.incomeHalf, to.incomeHalf, share), truth: mix(from.truth, to.truth, share) };
}

const canAsk = (s: GameState, turf: Turf) => isEndless(s) && s.stage !== 'street' && !isKnown(turf);

/** Whether you can put money out about this crew today. */
export const canAskAround = (s: GameState, turf: Turf) => canAsk(s, turf) && !turf.asking && s.day >= (turf.askAgain ?? 0);

/** Whether there's a fight you lost that people still talk about. */
export function canAskWhy(s: GameState, turf: Turf): boolean {
  const { lost, askingWhy } = turf;
  return canAsk(s, turf) && !!lost && !lost.beaten && !askingWhy && s.day <= lost.day + STREET_MONEY.loss.days;
}

/** Put money on the street and see who talks. */
export function putMoneyOut(s: GameState, place: PlaceId, about: AskAbout, amount: number): boolean {
  const turf = turfAt(s, place);
  const cost = Math.round(amount);
  if (!turf || !(about === 'crew' ? canAskAround : canAskWhy)(s, turf) || !(cost >= leastOffer(s, about))) return false;
  const offer: StreetOffer = { size: cost / seriousOffer(s, about), due: s.day + STREET_MONEY.days };
  if (!spend(s, cost)) return false;
  book(s, 'turf', -cost);
  const { crew } = rivalAt(place)!;
  if (about === 'crew') {
    turf.asking = offer;
    turf.askAgain = s.day + STREET_MONEY.wait;
    say(s, `You put ${money(cost)} on the street to find out about ${crew}. Somebody should talk by tomorrow.`);
  } else {
    turf.askingWhy = offer;
    say(s, `You put ${money(cost)} on the street to find out why you lost to ${crew}. Somebody should talk by tomorrow.`);
  }
  return true;
}

type Miss = typeof STREET_MONEY.wrong.strength | typeof STREET_MONEY.wrong.backup;

/** One answer about a number of people. Nothing marks a wrong one. */
function hear(s: GameState, truth: number, { half, truth: odds }: ReturnType<typeof quality>, { off, within: [low, high] }: Miss): Range {
  if (chance(s, odds)) return look(s, truth, { off: half, half });
  const miss = between(s, off[0], off[1]);
  const [under, over] = [Math.max(low, truth - miss), Math.min(high, truth + miss)];
  // A small crew can't sound much smaller, so that one comes out too high.
  const way = chance(s, 0.5) ? [under, over] : [over, under];
  return look(s, way.find(n => Math.abs(n - truth) >= off[0]) ?? over, { off: 0, half });
}

/** One answer about what they make in a week. */
function hearIncome(s: GameState, { weekly, slump }: Turf, { incomeHalf, truth }: ReturnType<typeof quality>): Range {
  const real = weekly * (1 - slump);
  const middle = real * (chance(s, truth) ? spread(s, [1 - incomeHalf / 2, 1 + incomeHalf / 2]) : spread(s, pick(s, STREET_MONEY.wrong.income)));
  return [thousands(middle * (1 - incomeHalf)), thousands(middle * (1 + incomeHalf))];
}

/** Somebody you haven't heard from lately. */
function someone(s: GameState, turf: Turf, people: readonly string[]): string {
  const heard = turf.reports?.map(r => r.who) ?? [];
  const fresh = people.filter(who => !heard.includes(who));
  return pick(s, fresh.length ? fresh : people);
}

/** Why you lost, going by the numbers they gave you, so a wrong number comes with the wrong reason. */
function reasonFor({ yours, help, thought }: LostFight, [low, high]: Range): LossReason {
  const crew = (low + high) / 2;
  if (yours >= crew + help) return 'luck';
  if (yours >= crew) return 'help';
  return thought && crew + help > thought[1] ? 'surprise' : 'bigger';
}

/** Whoever you were waiting on comes back. */
export function streetTalkDay(s: GameState, place: PlaceId, turf: Turf) {
  const { asking, askingWhy, lost } = turf;
  if (asking && s.day >= asking.due) {
    delete turf.asking;
    if (canAsk(s, turf)) {
      const got = quality(asking.size);
      const { strength, backup } = STREET_MONEY.wrong;
      deliver(s, place, turf, {
        from: 'street', who: someone(s, turf, TALKERS), day: s.day, about: s.day,
        strength: hear(s, turf.strength, got, strength), income: hearIncome(s, turf, got), backup: hear(s, turf.backup, got, backup),
      });
    }
  }
  if (askingWhy && s.day >= askingWhy.due) {
    delete turf.askingWhy;
    if (lost && canAsk(s, turf)) {
      const got = quality(askingWhy.size);
      const strength = hear(s, lost.strength, got, STREET_MONEY.wrong.strength);
      deliver(s, place, turf, {
        from: 'loss', who: someone(s, turf, WITNESSES), day: s.day, about: lost.day, strength, why: reasonFor(lost, strength),
        // If you'd already beaten some of them, you've had your own look at the rest.
        ...(lost.help === turf.backup ? { backup: hear(s, turf.backup, got, STREET_MONEY.wrong.backup) } : {}),
        ...(lost.beaten ? { beaten: true } : {}),
      });
      delete turf.lost;
    }
  }
}

function deliver(s: GameState, place: PlaceId, turf: Turf, report: Omit<CrewReport, 'id'>) {
  const line = reportLine(rivalAt(place)!.crew, addReport(turf, report));
  say(s, line);
  s.notices.push({ type: 'crewTalk', line: `${line} It's in their profile, under Rivals. Not everything you hear is true.` });
}
