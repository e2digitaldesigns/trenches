import { ESTATE, LOT_KINDS, LOT_MARKET, lotById, PUSHES } from '../config/estate';
import { CONTROL, RENTS } from '../config/trouble';
import { lieutenant } from '../crew/members';
import { points } from '../crew/ratings';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { spread } from '../rng';
import type { GameState, Property } from '../types';
import { controls } from './control';
import { watchCleaning } from './irs';
import { isBoss } from './properties';

export interface LotOutput {
  rent: number;
  /** Dirty money it can take in a day at its current push. */
  volume: number;
  /** Share lost along the way. */
  fee: number;
}

export function lotOutput({ lot: id, push }: Pick<Property, 'lot' | 'push'>): LotOutput {
  const lot = lotById(id);
  if (!lot) return { rent: 0, volume: 0, fee: 0 };
  const { rent, cleans } = LOT_KINDS[lot.type];
  const market = LOT_MARKET[lot.place];
  const { volume, fee } = PUSHES[push];
  return { rent: Math.round(rent * market), volume: Math.round(cleans * market * volume), fee };
}

export const isOpen = (s: GameState, { burned, closedUntil }: Property) => !burned && s.day > closedUntil;

/** Rent at the level you've set, before anything else changes it. */
export const baseRent = (p: Property) => Math.round(lotOutput(p).rent * RENTS[p.rent].rent);

/** What a building brings in today. A neighborhood you run pays more, and tenants on strike pay nothing. */
export function rentToday(s: GameState, p: Property): number {
  const place = lotById(p.lot)?.place;
  if (!place || !isOpen(s, p) || s.day <= p.strikeUntil) return 0;
  return Math.round(baseRent(p) * (controls(s, place) ? CONTROL.rent : 1));
}

/** Rent comes in and dirty money gets cleaned. On office days, the lieutenant runs your old route too. */
export function estateDay(s: GameState, inOffice: boolean) {
  if (!isBoss(s)) return;
  if (inOffice) runRoute(s);
  // The easiest-going places clean first, because they lose the least.
  const washedBy = s.properties.filter(p => isOpen(s, p)).sort((a, b) => lotOutput(a).fee - lotOutput(b).fee).map(p => ({ lot: p.lot, amount: work(s, p) }));
  watchCleaning(s, washedBy);
  const { rent, washed, cleaned } = s.report;
  s.record.cleaned += rent + cleaned;
  if (rent + washed) say(s, `Your buildings made ${money(rent)} in rent${washed ? ` and turned ${money(washed)} of dirty money into ${money(cleaned)} clean` : ''}.`, 'good');
}

function work(s: GameState, property: Property): number {
  const { volume, fee } = lotOutput(property);
  const rent = rentToday(s, property);
  const washed = Math.max(0, Math.min(volume, s.cash - s.cashFloor));
  const cleaned = Math.round(washed * (1 - fee));
  s.cash -= washed;
  s.bank += rent + cleaned;
  book(s, 'rent', rent);
  book(s, 'cleaning', cleaned - washed);
  s.report.rent += rent;
  s.report.washed += washed;
  s.report.cleaned += cleaned;
  return washed;
}

/** Someone else carries the coat now. It pays less than doing it yourself, but nobody shoots at you. */
function runRoute(s: GameState) {
  const boss = lieutenant(s);
  if (!boss) return;
  const reach = Math.min(s.space * ESTATE.routePerSpace, s.cash * ESTATE.routeCashShare);
  const made = Math.round(reach * (ESTATE.routeSkillBase + points(boss.skill) * ESTATE.routeSkillStep) * spread(s, ESTATE.routeSpread));
  s.cash += made;
  book(s, 'route', made);
  s.report.route = made;
  say(s, `${boss.name} ran your old route and made ${money(made)}.`, 'good');
}
