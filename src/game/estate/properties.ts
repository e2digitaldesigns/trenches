import { ESTATE, LOT_KINDS, LOT_MARKET, lotById, type Lot } from '../config/estate';
import { TENANTS } from '../config/trouble';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { resaleValue } from '../selectors';
import type { GameState, LotType, Push } from '../types';

/** True once you run things from an office. */
export const isBoss = (s: GameState) => s.stage === 'estate' || s.stage === 'wall';

export const ownedLot = (s: GameState, id: string) => s.properties.find(p => p.lot === id);
export const owns = (s: GameState, type: LotType) => s.properties.filter(p => lotById(p.lot)?.type === type).length;

export function lotPrice(s: GameState, lot: Lot): number {
  const discount = lot.type === 'builder' ? 0 : owns(s, 'builder') * ESTATE.builderDiscount;
  return Math.round(LOT_KINDS[lot.type].price * LOT_MARKET[lot.place] * (1 - discount));
}

/** Your first laundromat can be bought with a bag of cash. Everything after that takes clean money. */
export const takesCash = (s: GameState, lot: Lot) => lot.type === 'laundromat' && !s.record.lotsBought;
export const isRivals = (s: GameState, id: string) => s.rival.lots.includes(id);
export const canBuy = (s: GameState, lot: Lot) => !isRivals(s, lot.id) && (takesCash(s, lot) ? s.cash : s.bank) >= lotPrice(s, lot);

/** Puts a building in your name. What it's worth later follows its usual price, not what you overpaid. */
export function addLot(s: GameState, lot: Lot, value: number, paid: number) {
  book(s, 'buildings', -paid);
  s.record.lotsBought++;
  s.properties.push({ lot: lot.id, paid: value, push: 'normal', rent: 'fair', mood: TENANTS.startMood, strikeUntil: 0, closedUntil: 0, burned: false });
}

export const loseLot = (s: GameState, id: string) => { s.properties = s.properties.filter(p => p.lot !== id); };

export function buyLot(s: GameState, id: string): boolean {
  const lot = lotById(id);
  if (!lot || ownedLot(s, id) || !canBuy(s, lot)) return false;
  const paid = lotPrice(s, lot);
  if (takesCash(s, lot)) s.cash -= paid;
  else s.bank -= paid;
  addLot(s, lot, paid, paid);
  say(s, `You bought ${lot.name} for ${money(paid)}.`, 'good');
  return true;
}

export function sellLot(s: GameState, id: string): boolean {
  const owned = ownedLot(s, id);
  if (!owned) return false;
  s.bank += resaleValue(owned);
  book(s, 'buildings', resaleValue(owned));
  loseLot(s, id);
  say(s, `You sold ${lotById(id)?.name} for ${money(resaleValue(owned))}.`);
  return true;
}

export function setPush(s: GameState, id: string, push: Push): boolean {
  const owned = ownedLot(s, id);
  if (!owned || owned.push === push) return false;
  owned.push = push;
  return true;
}

export function setFloor(s: GameState, amount: number): boolean {
  const floor = Math.max(0, Math.floor(amount || 0));
  if (floor === s.cashFloor) return false;
  s.cashFloor = floor;
  return true;
}
