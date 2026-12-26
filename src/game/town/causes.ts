import { CAUSE_TERMS as C, causeByKey } from '../config/causes';
import { PLACES, placeById } from '../config/places';
import { money } from '../format';
import { giftScale, rollSteps } from '../gifts';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect } from '../respect';
import { isEndless, worth } from '../selectors';
import type { GameState, PlaceId } from '../types';

/** What a cause hopes you'll give. */
export const causeAsk = (s: GameState, key: string) =>
  Math.round(Math.max(C.min, worth(s) * C.share) * (causeByKey(key)?.ask ?? 1) / 100) * 100;

/** First day a cause will take another gift. Older saves only tracked the church. */
export const causeAgain = (s: GameState, key: string) => s.town.givenAgain?.[key] ?? (key === 'brooklynChurch' ? s.town.churchAgain : 0);

/** You backed this borough's alderman and he hasn't forgotten yet. */
export const hasPull = (s: GameState, place: PlaceId = s.at) => s.day <= (s.town.pull?.[place] ?? 0);

/** Days of a perk or favor a gift buys. */
export const causeDays = (key: string, paid: number, asked: number) => {
  const cause = causeByKey(key);
  const base = cause?.gift === 'campaign' ? C.campaignDays * (cause.lasts ?? 1) : C.perkDays;
  return Math.round(base * giftScale(paid, asked));
};

/** Give what you like. The asking price is the best deal, and more helps a little more, up to double. */
export function giveTo(s: GameState, key: string, amount: number): boolean {
  const cause = causeByKey(key);
  const paid = Math.round(amount);
  if (!isEndless(s) || !cause || cause.place !== s.at || s.day < causeAgain(s, key) || paid < 1 || s.cash < paid) return false;
  const asked = causeAsk(s, key);
  s.cash -= paid;
  book(s, 'donations', -paid);
  s.record.donated += paid;
  s.town.givenAgain = { ...s.town.givenAgain, [key]: s.day + C.gap };
  const where = placeById(cause.place).name;
  let line: string;
  if (cause.gift === 'respect') {
    const steps = rollSteps(s, giftScale(paid, asked));
    if (steps) changeRespect(s, steps, cause.place);
    line = steps ? `${where} noticed${steps > 1 ? ', a lot' : ''}.` : 'Hardly anybody noticed.';
  } else {
    const days = causeDays(key, paid, asked);
    if (cause.gift === 'campaign') {
      // Kept for later: politicians remember who paid for their campaigns, and so do the people digging into them.
      s.town.backed = { ...s.town.backed, [key]: (s.town.backed?.[key] ?? 0) + paid };
      s.town.favors = { ...s.town.favors, [key]: { ...s.town.favors?.[key], on: s.day, met: paid >= asked, used: false } };
      if (days) for (const place of cause.citywide ? PLACES.map(p => p.id) : [cause.place]) s.town.pull = { ...s.town.pull, [place]: Math.max(s.town.pull?.[place] ?? 0, s.day + days) };
    } else if (days) s.perks[cause.gift] = Math.max(s.perks[cause.gift] ?? 0, s.day + days);
    line = days ? `It buys you ${days} day${days > 1 ? 's' : ''}.` : 'It was too little to make a difference.';
  }
  say(s, `You gave ${money(paid)} to ${cause.name}. ${line}`, line.startsWith('It was') || line.startsWith('Hardly') ? '' : 'good');
  return true;
}
