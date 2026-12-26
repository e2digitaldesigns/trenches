import { lotById, LOTS, type Lot } from '../config/estate';
import { RULES } from '../config/rules';
import { RIVAL } from '../config/trouble';
import { strongest } from '../crew/muscle';
import { points, steady } from '../crew/ratings';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { changeRespect } from '../respect';
import { chance, pick } from '../rng';
import type { GameState, RivalOffer } from '../types';
import { ownedIn } from './control';
import { burn } from './fires';
import { addLot, isRivals, lotPrice, loseLot, ownedLot } from './properties';

export const rivalAsks = (s: GameState, lot: Lot) => Math.round(lotPrice(s, lot) * RIVAL.asks);

/** He likes the blocks you like. Returns true if he did something. */
export function rivalMoves(s: GameState): boolean {
  if (!s.properties.length) return false;
  if (s.rival.lots.length < RIVAL.most && chance(s, RIVAL.buys)) {
    const open = LOTS.filter(lot => !ownedLot(s, lot.id) && !isRivals(s, lot.id));
    const most = Math.max(...open.map(lot => ownedIn(s, lot.place)));
    const lot = open.length ? pick(s, open.filter(o => ownedIn(s, o.place) === most)) : undefined;
    if (lot) {
      s.rival.lots.push(lot.id);
      s.notices.push({ type: 'rivalBought', lot: lot.id });
      say(s, `${RIVAL.name} bought ${lot.name} out from under you.`, 'bad');
      return true;
    }
  }
  const standing = s.properties.filter(p => !p.burned);
  if (!standing.length || !chance(s, RIVAL.offerChance)) return false;
  const wanted = pick(s, standing);
  s.pending.push({ type: 'rivalOffer', lot: wanted.lot, price: Math.round(wanted.paid * RIVAL.pays) });
  return true;
}

export function answerRivalOffer(s: GameState, { lot, price }: RivalOffer, yes: boolean): boolean {
  s.pending.shift();
  if (!yes || !ownedLot(s, lot)) return true;
  loseLot(s, lot);
  s.rival.lots.push(lot);
  s.bank += price;
  book(s, 'buildings', price);
  say(s, `You sold ${lotById(lot)?.name} to ${RIVAL.short} for ${money(price)}.`);
  return true;
}

/** Pay what he's asking. */
export function buyFromRival(s: GameState, id: string): boolean {
  const lot = lotById(id);
  if (!lot || !isRivals(s, id) || s.bank < rivalAsks(s, lot)) return false;
  const price = rivalAsks(s, lot);
  s.bank -= price;
  s.rival.lots = s.rival.lots.filter(other => other !== id);
  addLot(s, lot, lotPrice(s, lot), price);
  say(s, `You bought ${lot.name} from ${RIVAL.short} for ${money(price)}.`, 'good');
  return true;
}

export function leanOdds(s: GameState): number {
  const muscle = strongest(s);
  return muscle ? RIVAL.leanBase + points(muscle.strength) * RIVAL.leanPerStrength : 0;
}

/** Sends your strongest guard to explain things. If it goes badly, one of your buildings burns. */
export function leanOnRival(s: GameState, id: string): boolean {
  const lot = lotById(id);
  const muscle = strongest(s);
  if (!lot || !muscle || !isRivals(s, id) || s.day < s.rival.leanAgain) return false;
  s.rival.leanAgain = s.day + RIVAL.leanGap;
  const won = chance(s, leanOdds(s));
  const noticed = chance(s, RIVAL.leanStar * steady(muscle.smarts));
  if (noticed) s.stars = Math.min(RULES.maxStars, s.stars + 1);
  const cops = noticed ? ' The cops noticed.' : '';
  if (won) {
    s.rival.lots = s.rival.lots.filter(other => other !== id);
    changeRespect(s, 1, lot.place);
    say(s, `${muscle.name} had a talk with ${RIVAL.short}, and ${lot.name} is back on the market.${cops}`, 'good');
    return true;
  }
  say(s, `${RIVAL.short} didn't scare.${cops}`, 'bad');
  const standing = s.properties.filter(p => !p.burned);
  if (standing.length) burn(s, pick(s, standing), `${RIVAL.short} sends his regards.`);
  return true;
}
