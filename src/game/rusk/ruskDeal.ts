import { RUSK } from '../config/rusk';
import { RUSK_DEAL as D, RUSK_SERVICES, type RuskService } from '../config/ruskDeal';
import { money } from '../format';
import { say } from '../log';
import { spread } from '../rng';
import { isEndless, worth } from '../selectors';
import type { GameState } from '../types';
import { moveRusk, onPayroll, ruskPay } from './rusk';

export type RuskDealMove =
  | { action: 'ask'; services: RuskService[] }
  | { action: 'offer'; amount: number }
  | { action: 'accept' | 'walk' };

/** His price for these, every payday. */
export const askFor = (s: GameState, services: RuskService[]) =>
  Math.round(ruskPay(worth(s)) * RUSK_SERVICES.filter(x => services.includes(x.id)).reduce((sum, x) => sum + x.share, 0) / 500) * 500;

/** The less you have on him, the closer to his price you have to come. */
const floorNow = (s: GameState) => {
  const [lo, hi] = D.floorRange;
  return Math.max(lo, Math.min(hi, D.floor - s.rusk.leverage * D.floorPerLeverage + spread(s, [-0.05, 0.05])));
};

function shake(s: GameState, services: RuskService[], pay: number) {
  const { rusk } = s;
  const was = onPayroll(s);
  rusk.pay = Math.max(RUSK.payMin, pay);
  rusk.services = services;
  rusk.talk = undefined;
  if (!was) moveRusk(s, { mood: 10 });
  const names = RUSK_SERVICES.filter(x => services.includes(x.id)).map(x => x.label.toLowerCase()).join(', ');
  say(s, `Rusk shook on it: ${money(rusk.pay)} every ${RUSK.payEvery} days for ${names}.`);
}

/** Working out what you pay Rusk for, and how much. */
export function ruskDeal(s: GameState, move: RuskDealMove): boolean {
  const { rusk } = s;
  if (!isEndless(s) || !rusk.met || rusk.owned || rusk.dead) return false;
  switch (move.action) {
    case 'ask': {
      const services = RUSK_SERVICES.map(x => x.id).filter(id => move.services.includes(id));
      if (!services.length || s.day < (rusk.sulkUntil ?? 0)) return false;
      rusk.talk = { services, ask: askFor(s, services), floor: floorNow(s), tries: 0 };
      return true;
    }
    case 'offer': {
      const t = rusk.talk;
      if (!t || move.amount < 1 || move.amount > t.ask) return false;
      if (move.amount >= t.ask * t.floor) {
        shake(s, t.services, Math.round(move.amount / 100) * 100);
        return true;
      }
      t.tries++;
      if (t.tries >= D.tries) {
        rusk.talk = undefined;
        rusk.sulkUntil = s.day + D.sulkDays;
        moveRusk(s, { mood: D.sulkMood });
        say(s, `Rusk got tired of the lowballing. He won't talk terms for ${D.sulkDays} days.`, 'bad');
        return true;
      }
      t.ask = Math.max(Math.round(t.ask * t.floor / 100) * 100, Math.round((t.ask + move.amount) / 2 / 100) * 100);
      say(s, `Rusk laughed. He'll do it for ${money(t.ask)}.`);
      return true;
    }
    case 'accept':
      if (!rusk.talk) return false;
      shake(s, rusk.talk.services, rusk.talk.ask);
      return true;
    case 'walk':
      if (!rusk.talk) return false;
      rusk.talk = undefined;
      return true;
  }
}
