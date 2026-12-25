import { RULES } from './config/rules';
import { money } from './format';
import { book } from './ledger';
import { say } from './log';
import { hasPerk } from './perks';
import { maxHealth, place } from './selectors';
import type { GameState } from './types';

/** Heals as much as you can afford. */
export function hospitalQuote(s: GameState) {
  const missing = maxHealth(s) - s.health;
  if (hasPerk(s, 'freeCare')) return { each: 0, points: missing, cost: 0 };
  const each = RULES.hospitalBase + RULES.hospitalPerDay * s.day;
  const points = Math.min(missing, Math.floor(s.cash / each));
  return { each, points, cost: points * each };
}

export function heal(s: GameState): boolean {
  const { points, cost } = hospitalQuote(s);
  if (!place(s).hospital || points < 1) return false;
  s.cash -= cost;
  book(s, 'health', -cost);
  s.health += points;
  say(s, `The hospital patched you up for ${cost ? money(cost) : 'free'}. Health is ${s.health}.`, 'good');
  return true;
}
