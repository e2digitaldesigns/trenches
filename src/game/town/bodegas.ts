import { BODEGA, BODEGAS } from '../config/bodegas';
import { goodById, GOODS } from '../config/goods';
import { placeById } from '../config/places';
import { RULES } from '../config/rules';
import { RUSK } from '../config/rusk';
import { money } from '../format';
import { book } from '../ledger';
import { say } from '../log';
import { emptyBag } from '../newGame';
import { clampQty } from '../quantity';
import { chance, spread } from '../rng';
import { warnChance } from '../rusk/rusk';
import { changeTrust, trustOf } from './bodegaDeals';
import { changeRespect, localRespect } from '../respect';
import { RAT } from '../config/rat';
import { isEndless, room } from '../selectors';
import { addToBag, removeFromBag } from '../trade';
import type { Bodega, GameState, GoodId, PlaceId } from '../types';

const emptyBodega = (): Bodega => ({ stock: emptyBag(), paid: emptyBag(), raidOn: 0 });
export const bodegaAt = (s: GameState, place: PlaceId = s.at): Bodega => s.town.bodegas?.[place] ?? emptyBodega();
export const held = (b: Bodega) => GOODS.reduce((sum, g) => sum + b.stock[g.id], 0);
/** What everything in the bodegas cost you. */
export const bodegaValue = (s: GameState) => Object.values(s.town.bodegas ?? {}).reduce((sum, b) => sum + GOODS.reduce((t, g) => t + b.stock[g.id] * b.paid[g.id], 0), 0);
export const hasBodega = (s: GameState, place: PlaceId = s.at) => isEndless(s) && !!BODEGAS[place] && (!s.record.deadOwners?.includes(place) || !!s.record.shops?.includes(place));
/** You've shaken on it. Product left before deals existed counts. */
export const hasDeal = (b: Bodega) => !!b.deal || held(b) > 0;
/** You can't deal with a dead man. */
export const ownerDead = (s: GameState, place: PlaceId = s.at) => !!s.record.deadOwners?.includes(place) && !s.record.shops?.includes(place);
/** The bodegas you have a deal with. */
export const yourBodegas = (s: GameState) => (Object.entries(s.town.bodegas ?? {}) as [PlaceId, Bodega][]).filter(([, b]) => hasDeal(b));

/** What he keeps for holding some of your product. */
export const bodegaFee = (s: GameState, id: GoodId, n: number) => Math.round(n * (s.prices[id] ?? (goodById(id).min + goodById(id).max) / 2) * (bodegaAt(s).cut ?? BODEGA.fee));
export const roomLeft = (b: Bodega) => (b.room ?? BODEGA.room) - held(b);

export function bodegaMax(s: GameState, id: GoodId, dir: 'in' | 'out'): number {
  if (!hasBodega(s)) return 0;
  const b = bodegaAt(s);
  if (!hasDeal(b) || b.owed) return 0;
  if (dir === 'out') return Math.max(0, Math.min(b.stock[id], room(s)));
  const fits = Math.min(s.bag[id], roomLeft(b));
  // You also need the money for his fee, from your coat or the bank.
  let n = fits;
  while (n > 0 && bodegaFee(s, id, n) > s.cash + s.bank) n = Math.floor(n * 0.9);
  return Math.max(0, n);
}

export function saveBodega(s: GameState, b: Bodega, place: PlaceId = s.at) {
  s.town.bodegas = { ...s.town.bodegas, [place]: b };
}
const save = (s: GameState, b: Bodega) => saveBodega(s, b);

export function moveBodega(s: GameState, id: GoodId, dir: 'in' | 'out', qty: number): boolean {
  const n = clampQty(qty, bodegaMax(s, id, dir));
  if (!n) return false;
  const b = structuredClone(bodegaAt(s));
  const { owner } = BODEGAS[s.at]!;
  if (dir === 'out') {
    addToBag(s, id, n, b.paid[id]);
    b.stock[id] -= n;
    if (!b.stock[id]) b.paid[id] = 0;
    save(s, b);
    return true;
  }
  const fee = bodegaFee(s, id, n);
  const fromCash = Math.min(s.cash, fee);
  s.cash -= fromCash;
  s.bank -= fee - fromCash;
  book(s, 'gear', -fee);
  const paid = s.paid[id];
  removeFromBag(s, id, n);
  // A detective with a grudge knows exactly when you'll be there, and so does a bitter owner.
  const ruskSetUp = s.rusk.met && !s.rusk.owned && !s.rusk.dead && s.rusk.mood < RUSK.angryAt && chance(s, BODEGA.setUp);
  if (ruskSetUp || (trustOf(b) < BODEGA.lowTrust && chance(s, BODEGA.setUp / 2))) {
    book(s, 'law', -Math.round(n * paid));
    s.town.setUp = { place: s.at, day: s.day, loss: Math.round(n * paid), culprit: ruskSetUp ? 'rusk' : 'owner' };
    // Word gets around that somebody took you for a ride. The bigger the loss, the worse it looks.
    changeRespect(s, n >= 100 ? -2 : -1);
    s.stars = Math.min(RULES.maxStars, s.stars + 1);
    const line = `Narcotics hit ${BODEGAS[s.at]!.name} the minute you walked in, and took the ${n} you brought. Somebody knew you were coming, and the street knows you got taken.`;
    say(s, line, 'bad');
    s.notices.push({ type: 'raid', line });
    save(s, b);
    return true;
  }
  b.paid[id] = (b.paid[id] * b.stock[id] + paid * n) / (b.stock[id] + n);
  b.stock[id] += n;
  save(s, b);
  say(s, `${owner} put ${n} in the back for you and kept ${money(fee)}.`);
  return true;
}

/** Bodega owners skim, and bodegas get raided. A detective on your payroll warns you a day ahead. */
export function bodegaDay(s: GameState) {
  if (!isEndless(s)) return;
  for (const [place, b] of Object.entries(s.town.bodegas ?? {}) as [PlaceId, Bodega][]) {
    const { name, owner } = BODEGAS[place]!;
    const where = placeById(place).name;
    if (b.mine && b.rentDue && s.day >= b.rentDue) {
      // Your own store: the register takes in money, clean, and the clerk gets paid.
      b.rentDue = s.day + BODEGA.rentEvery;
      const sales = Math.round(RAT.shopSales * (b.room ?? 100) / 100 * (0.5 + localRespect(s, place) / 10));
      s.bank += sales;
      book(s, 'rent', sales);
      s.record.cleaned += sales;
      if (s.cash + s.bank >= (b.rent ?? 0)) {
        const wages = b.rent ?? 0;
        const fromCash = Math.min(s.cash, wages);
        s.cash -= fromCash;
        s.bank -= wages - fromCash;
        book(s, 'wages', -wages);
        say(s, `${name} in ${where} took in ${money(sales)} this week, clean. The clerk got ${money(wages)}.`, 'good');
      } else {
        b.owed = (b.owed ?? 0) + (b.rent ?? 0);
        say(s, `You couldn't pay the clerk at ${name} in ${where}. Nobody's opening the back room until you do.`, 'bad');
      }
    } else if (b.deal && b.rent && b.rentDue && s.day >= b.rentDue) {
      b.rentDue = s.day + BODEGA.rentEvery;
      if (s.cash + s.bank >= b.rent) {
        const fromCash = Math.min(s.cash, b.rent);
        s.cash -= fromCash;
        s.bank -= b.rent - fromCash;
        book(s, 'gear', -b.rent);
        changeTrust(b, BODEGA.trustPaid);
      } else {
        b.owed = (b.owed ?? 0) + b.rent;
        changeTrust(b, BODEGA.trustMissed);
        say(s, `You couldn't pay ${owner} in ${where} his ${money(b.rent)} for the week. He's holding your product until you do.`, 'bad');
      }
    }
    if (!held(b)) { b.raidOn = 0; continue; }
    const bitter = !b.mine && trustOf(b) < BODEGA.lowTrust;
    if (b.raidOn && s.day >= b.raidOn) {
      raid(s, place, b);
      continue;
    }
    // A bitter owner might call the cops on you himself.
    if (!b.raidOn && chance(s, BODEGA.raid + s.stars * BODEGA.raidPerStar + (bitter ? BODEGA.tipOff : 0))) {
      if (chance(s, warnChance(s))) {
        b.raidOn = s.day + 1;
        const line = `Detective Rusk says narcotics will hit ${name} in ${where} tomorrow. Get your product out today.`;
        say(s, line, 'bad');
        s.notices.push({ type: 'raid', line });
      } else raid(s, place, b);
      continue;
    }
    if (!b.mine && chance(s, BODEGA.skim * (bitter ? 3 : trustOf(b) >= 80 ? 0.5 : 1))) {
      const id = GOODS.find(g => b.stock[g.id] > 0)!.id;
      const n = Math.max(1, Math.round(b.stock[id] * spread(s, BODEGA.skimShare)));
      b.stock[id] -= n;
      book(s, 'stolen', -Math.round(n * b.paid[id]));
      say(s, `You count what ${owner} is holding in ${where}, and ${n} ${goodById(id).name.toLowerCase()} is missing.`, 'bad');
    }
  }
}

function raid(s: GameState, place: PlaceId, b: Bodega) {
  const lost = GOODS.reduce((sum, g) => sum + b.stock[g.id] * b.paid[g.id], 0);
  const count = held(b);
  book(s, 'law', -Math.round(lost));
  Object.assign(b, emptyBodega());
  const line = `Narcotics raided ${BODEGAS[place]!.name} in ${placeById(place).name} and took the ${count} you had there.`;
  say(s, line, 'bad');
  s.notices.push({ type: 'raid', line });
}
