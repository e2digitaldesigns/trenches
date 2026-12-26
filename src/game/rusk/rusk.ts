import { RUSK } from '../config/rusk';
import type { RuskService } from '../config/ruskDeal';
import type { GameState, RuskState } from '../types';

export const newRusk = (): RuskState => ({ heard: false, met: false, leverage: RUSK.startLeverage, mood: RUSK.startMood, pay: 0, nextMeet: 0, coverUntil: 0, owned: false });

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export function moveRusk(s: GameState, { mood = 0, leverage = 0 }: { mood?: number; leverage?: number }) {
  s.rusk.mood = clamp(s.rusk.mood + mood, 0, 100);
  s.rusk.leverage = clamp(s.rusk.leverage + leverage, -100, 100);
}

/** He's gone, and so is everything between you: no pay, no debts, no cover, no hold on him. */
export function buryRusk(s: GameState) {
  Object.assign(s.rusk, { dead: true, owned: false, pay: 0, owed: 0, freeWeeks: 0, coverUntil: 0, talk: undefined });
}

export const onPayroll = (s: GameState) => s.rusk.pay > 0 && !s.rusk.dead;
/** On the payroll for this. Older saves, which never chose, pay for everything. */
export const covers = (s: GameState, service: RuskService) => onPayroll(s) && (!s.rusk.services || s.rusk.services.includes(service));
/** What his payroll costs every payday, based on how big you are. */
export const ruskPay = (worth: number) => Math.round(Math.min(RUSK.payMax, Math.max(RUSK.payMin, worth * RUSK.payShare)) / 500) * 500;

/** You're meeting him today and he's on your side, so the regular cops leave you alone. */
export const clearsToday = (s: GameState) => (onPayroll(s) || s.rusk.owned) && s.pending.some(p => p.type === 'rusk');

/** How much he cuts the chance of your runners getting picked up. */
export function ruskCover(s: GameState): number {
  if (s.rusk.owned || s.day <= s.rusk.coverUntil) return RUSK.coverOwned;
  return covers(s, 'cover') && s.rusk.mood >= RUSK.coverMood ? RUSK.coverPaid : 1;
}

/** Chance he warns you before a rival crew hits your runner. */
export const warnChance = (s: GameState) => (s.rusk.dead ? 0 : s.rusk.owned ? RUSK.warnOwned : covers(s, 'warnings') && s.rusk.mood >= RUSK.warnMood ? RUSK.warnPaid : 0);
/** An angry detective on your payroll feeds you lies, so you walk into trouble. */
export const lying = (s: GameState) => !s.rusk.owned && onPayroll(s) && s.rusk.mood < RUSK.lieMood;

export function ruskMood(s: GameState): string {
  if (s.rusk.owned) return 'Works for you';
  const { mood } = s.rusk;
  return mood < 25 ? 'Angry' : mood < 50 ? 'Cold' : mood < 75 ? 'Friendly' : 'Loyal';
}

export function ruskHold(s: GameState): string {
  const { leverage } = s.rusk;
  if (s.rusk.owned || leverage >= 60) return 'You own him';
  return leverage <= -60 ? 'He owns you' : leverage < -20 ? 'He has the upper hand' : leverage <= 20 ? 'Even' : 'You have the upper hand';
}
