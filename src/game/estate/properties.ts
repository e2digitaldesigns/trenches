import { ESTATE, LOT_KINDS, LOT_MARKET, lotById, type Lot } from '../config/estate';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import type { GameState, LotType, Property, Push } from '../types';

/** True once you run things from an office. */
export const isBoss = (s: GameState) => s.stage === 'estate';

export const ownedLot = (s: GameState, id: string) => s.properties.find(p => p.lot === id);
const owns = (s: GameState, type: LotType) => s.properties.filter(p => lotById(p.lot)?.type === type).length;

export function lotPrice(s: GameState, lot: Lot): number {
  const discount = lot.type === 'builder' ? 0 : owns(s, 'builder') * ESTATE.builderDiscount;
  return Math.round(LOT_KINDS[lot.type].price * LOT_MARKET[lot.place] * (1 - discount));
}

/** Your first laundromat can be bought with a bag of cash. Everything after that takes clean money. */
export const takesCash = (s: GameState, lot: Lot) => lot.type === 'laundromat' && !s.record.lotsBought;
export const canBuy = (s: GameState, lot: Lot) => (takesCash(s, lot) ? s.cash : s.bank) >= lotPrice(s, lot);

export function buyLot(s: GameState, id: string): boolean {
  const lot = lotById(id);
  if (!lot || ownedLot(s, id) || !canBuy(s, lot)) return false;
  const paid = lotPrice(s, lot);
  if (takesCash(s, lot)) s.cash -= paid;
  else s.bank -= paid;
  book(s, 'buildings', -paid);
  s.record.lotsBought++;
  s.properties.push({ lot: id, paid, push: 'normal' });
  say(s, `You bought ${lot.name} for ${money(paid)}.`, 'good');
  return true;
}

export const resaleValue = (p: Property) => Math.round(p.paid * ESTATE.resale);

export function sellLot(s: GameState, id: string): boolean {
  const owned = ownedLot(s, id);
  if (!owned) return false;
  s.bank += resaleValue(owned);
  book(s, 'buildings', resaleValue(owned));
  s.properties = s.properties.filter(p => p !== owned);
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
