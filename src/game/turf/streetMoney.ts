import { TALKERS, WITNESSES } from '../config/talkers';
import { STREET_MONEY, rivalAt } from '../config/turf';
import { streetReach } from '../crew/connections';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { isEndless, worth } from '../selectors';
import { spend } from '../town/payments';
import type { GameState, LossReason, LostFight, PlaceId, Quality, Range, StreetOffer, Turf } from '../types';
import { deliver, hear, hearAll, someone } from './answers';
import { isKnown } from './guess';
import { thousands } from './thousands';
import { turfAt } from './turf';

/** About the crew, or about why you lost to them. */
export type AskAbout = 'crew' | 'loss';

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** What a serious offer looks like. */
export function seriousOffer(s: GameState, about: AskAbout): number {
  const [low, high] = STREET_MONEY.ask;
  const full = Math.min(high, Math.max(low, thousands(worth(s) * STREET_MONEY.share)));
  return about === 'loss' ? Math.round(full * STREET_MONEY.loss.price) : full;
}

/** Less than this and nobody talks. */
export const leastOffer = (s: GameState, about: AskAbout) => Math.round(seriousOffer(s, about) * STREET_MONEY.least);

/** How an offer compares with a serious one. Somebody who knows people makes it go further. */
export const offerSize = (s: GameState, about: AskAbout, amount: number) => amount / seriousOffer(s, about) * streetReach(s);

/** The least that gets you the best answers there are, to the next $500. */
export const bestOffer = (s: GameState, about: AskAbout) => Math.ceil(seriousOffer(s, about) * STREET_MONEY.most / streetReach(s) / 500) * 500;

/** What an offer of this size gets you. */
export function quality(size: number): Quality {
  const { little, serious, top, most } = STREET_MONEY;
  const [from, to, share] = size <= 1 ? [little, serious, size] as const : [serious, top, Math.min(1, (size - 1) / (most - 1))] as const;
  return { half: Math.round(mix(from.half, to.half, share)), incomeHalf: mix(from.incomeHalf, to.incomeHalf, share), truth: mix(from.truth, to.truth, share) };
}

/** Whether there's anything left to find out about this crew. */
export const canAsk = (s: GameState, turf: Turf) => isEndless(s) && s.stage !== 'street' && !isKnown(turf);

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
  const offer: StreetOffer = { size: offerSize(s, about, cost), due: s.day + STREET_MONEY.days };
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
      deliver(s, place, turf, { from: 'street', who: someone(s, turf, TALKERS), day: s.day, about: s.day, ...hearAll(s, turf, quality(asking.size)) });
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
