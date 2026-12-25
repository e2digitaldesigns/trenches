import { BODEGA, BODEGAS } from '../config/bodegas';
import { RAT } from '../config/rat';
import { RULES } from '../config/rules';
import { strongest } from '../crew/muscle';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { chance, spread } from '../rng';
import { isEndless, worth } from '../selectors';
import type { Bodega, BodegaTalk, GameState, PlaceId } from '../types';
import { bodegaAt, hasDeal, saveBodega } from './bodegas';

export type DealAction =
  | { action: 'open'; room: number }
  | { action: 'offer'; rent: number; cut: number }
  | { action: 'accept' | 'lean' | 'walk' }
  | { action: 'payOwed'; place?: PlaceId }
  | { action: 'takeOver' };

const round = (n: number, to = 100) => Math.max(to, Math.round(n / to) * to);
const roundCut = (n: number) => Math.round(n * 1000) / 1000;
export const roomOf = (b: Bodega) => b.room ?? BODEGA.room;
export const cutOf = (b: Bodega) => b.cut ?? BODEGA.fee;
export const trustOf = (b: Bodega) => b.trust ?? BODEGA.trustStart;
export const changeTrust = (b: Bodega, by: number) => { b.trust = Math.max(0, Math.min(100, trustOf(b) + by)); };

/** How he feels about you, in a word. */
export function trustWord(b: Bodega): string {
  const t = trustOf(b);
  if (t >= 80) return 'Loyal';
  if (t >= 50) return 'Friendly';
  if (t >= BODEGA.lowTrust) return 'Wary';
  return 'Bitter';
}

/** Room sizes you can ask for: a quarter of his room at a time, more than you have now. */
export const roomChoices = (s: GameState, place: PlaceId = s.at) => {
  const spot = BODEGAS[place];
  if (!spot) return [];
  const have = hasDeal(bodegaAt(s, place)) ? roomOf(bodegaAt(s, place)) : 0;
  const step = spot.size / 4;
  return [1, 2, 3, 4].map(n => Math.round(step * n)).filter(n => n > have);
};

/** What he'd ask a week for this much room, if you asked today. */
export const rentFor = (s: GameState, room: number) => round(Math.max(BODEGA.rentMin, worth(s) * BODEGA.rentShare) * room / 100);
/** Up front, he wants a few weeks. For more room, only the extra. */
export const upFront = (b: Bodega, rent: number) => Math.max(0, (rent - (hasDeal(b) ? b.rent ?? 0 : 0)) * BODEGA.upFront);
/** How good an offer is for him, against what he first asked. */
const worthToHim = (t: BodegaTalk, rent: number, cut: number) => (rent / t.askRent + cut / t.askCut) / 2;

const canPay = (s: GameState, n: number) => s.cash + s.bank >= n;
function pay(s: GameState, n: number) {
  const fromCash = Math.min(s.cash, n);
  s.cash -= fromCash;
  s.bank -= n - fromCash;
  book(s, 'gear', -n);
}

function shake(s: GameState, b: Bodega, rent: number, cut: number, owner: string): boolean {
  const room = b.talk!.room;
  const fee = upFront(b, rent);
  if (!canPay(s, fee)) return false;
  pay(s, fee);
  const more = hasDeal(b);
  Object.assign(b, { deal: true, room, rent, cut, rentDue: b.rentDue ?? s.day + BODEGA.rentEvery, talk: undefined });
  b.trust = trustOf(b);
  say(s, `${more ? `${owner} cleared out more of the back` : `You shook on it with ${owner}`}: ${room} spaces for ${money(rent)} a week and ${pct(cut)} of whatever you leave${fee ? `, ${money(fee)} up front` : ''}.`, 'good');
  return true;
}

export const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** What his family wants to sign the store over. */
export const takeOverCost = (s: GameState, place: PlaceId = s.at) => Math.max(RAT.takeOverMin, rentFor(s, BODEGAS[place]!.size) * RAT.takeOverWeeks);

/** With the owner dead, the store can be yours. */
function takeOver(s: GameState, place: PlaceId): boolean {
  const spot = BODEGAS[place]!;
  const cost = takeOverCost(s, place);
  if (!s.record.deadOwners?.includes(place) || s.record.shops?.includes(place) || !canPay(s, cost)) return false;
  pay(s, cost);
  s.record.shops = [...(s.record.shops ?? []), place];
  const b: Bodega = { ...structuredClone(bodegaAt(s, place)), deal: true, mine: true, room: spot.size, rent: Math.round(RAT.shopWages * spot.size / 100), cut: 0, trust: 100, owed: 0, talk: undefined, rentDue: s.day + BODEGA.rentEvery };
  saveBodega(s, b, place);
  say(s, `${spot.owner}'s family signed ${spot.name} over to you for ${money(cost)}. All ${spot.size} spaces are yours. You pay the clerk every week, and the register pays you.`, 'good');
  return true;
}

/** Talking terms with a bodega owner: ask for room, offer, take his terms, lean on him, walk, or pay what you owe. */
export function bodegaDeal(s: GameState, move: DealAction): boolean {
  const place = move.action === 'payOwed' ? move.place ?? s.at : s.at;
  const spot = BODEGAS[place];
  if (!isEndless(s) || !spot) return false;
  if (move.action === 'takeOver') return takeOver(s, place);
  if (s.record.deadOwners?.includes(place)) return false;
  const b = structuredClone(bodegaAt(s, place));
  const { owner } = spot;
  const done = (ok: boolean) => { if (ok) saveBodega(s, b, place); return ok; };

  switch (move.action) {
    case 'payOwed': {
      if (!b.owed || !canPay(s, b.owed)) return false;
      pay(s, b.owed);
      say(s, b.mine ? `You paid the clerk at ${spot.name} the ${money(b.owed)} he was owed. The back room is open again.` : `You paid ${owner} the ${money(b.owed)} you owed. Your product is yours again.`);
      b.owed = 0;
      changeTrust(b, BODEGA.trustPaid);
      return done(true);
    }
    case 'open': {
      if (b.talk || b.owed || s.day < (b.walkedUntil ?? 0) || !roomChoices(s).includes(move.room)) return false;
      const rent = rentFor(s, move.room);
      b.talk = { room: move.room, askRent: rent, askCut: spot.cut, rent, cut: spot.cut, floor: spread(s, BODEGA.floor), tries: 0 };
      return done(true);
    }
    case 'offer': {
      const t = b.talk;
      if (!t || move.rent < 0 || move.cut < 0 || move.rent > t.rent || move.cut > t.cut) return false;
      if (worthToHim(t, move.rent, move.cut) >= t.floor) return done(shake(s, b, round(move.rent), roundCut(move.cut), owner));
      t.tries++;
      if (t.tries >= BODEGA.tries) {
        b.talk = undefined;
        b.walkedUntil = s.day + BODEGA.walkDays;
        changeTrust(b, BODEGA.trustWalk);
        say(s, `${owner} is done talking. Come back in ${BODEGA.walkDays} days.`, 'bad');
        return done(true);
      }
      // He meets you halfway, but never below what he'll take.
      t.rent = Math.max(round(t.askRent * t.floor), round((t.rent + move.rent) / 2));
      t.cut = Math.max(roundCut(t.askCut * t.floor), roundCut((t.cut + move.cut) / 2));
      say(s, `${owner} shook his head. He'll do ${money(t.rent)} a week and ${pct(t.cut)}.`);
      return done(true);
    }
    case 'accept':
      return !!b.talk && done(shake(s, b, b.talk.rent, b.talk.cut, owner));
    case 'lean': {
      const t = b.talk;
      const muscle = strongest(s);
      if (!t || !muscle) return false;
      changeTrust(b, BODEGA.leanTrust);
      const noticed = chance(s, BODEGA.leanStar);
      if (noticed) s.stars = Math.min(RULES.maxStars, s.stars + 1);
      say(s, `${muscle.name} had a word with ${owner}. He came down fast, and he won't forget it.${noticed ? ' The cops noticed.' : ''}`, 'bad');
      return done(shake(s, b, round(t.askRent * (1 - BODEGA.leanOff)), roundCut(t.askCut * (1 - BODEGA.leanOff)), owner));
    }
    case 'walk':
      if (!b.talk) return false;
      b.talk = undefined;
      return done(true);
  }
}
