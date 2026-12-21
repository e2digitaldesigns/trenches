import { RULES } from './config/rules';
import { money } from './format';
import { say } from './log';
import { place } from './selectors';
import type { GameState } from './types';

/** Heals as much as you can afford. */
export function hospitalQuote(s: GameState) {
  const each = RULES.hospitalBase + RULES.hospitalPerDay * s.day;
  const points = Math.min(RULES.health - s.health, Math.floor(s.cash / each));
  return { each, points, cost: points * each };
}

export function heal(s: GameState): boolean {
  const { points, cost } = hospitalQuote(s);
  if (!place(s).hospital || points < 1) return false;
  s.cash -= cost;
  s.health += points;
  say(s, `The hospital patched you up for ${money(cost)}. Health is ${s.health}.`, 'good');
  return true;
}
