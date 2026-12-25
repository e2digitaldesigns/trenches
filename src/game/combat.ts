import { RULES } from './config/rules';
import { say } from './log';
import { between, chance } from './rng';
import { careDiscount } from './hospital';
import type { GameState, Tone } from './types';

export const playerHits = (s: GameState) => chance(s, RULES.aimBase + s.guns * RULES.aimPerGun);

/** Everyone in the group takes a shot at you. Returns what happened, for the encounter window. */
export function takeFire(s: GameState, shooters: number, who: string): string {
  let damage = 0;
  for (let i = 0; i < shooters; i++) if (chance(s, RULES.shotHits)) damage += between(s, 4, 11);
  s.health = Math.max(0, s.health - damage);
  if (!s.health) {
    s.pending = [];
    s.over = 'shot';
    say(s, `${who} got you.`, 'bad');
  }
  return damage ? `You're hit for ${damage}.` : 'They missed.';
}

/** Closes the current encounter. A doctor may offer help if you're badly hurt. */
export function endEncounter(s: GameState, text: string, tone: Tone = 'good') {
  s.pending.shift();
  say(s, text, tone);
  const price = Math.round((between(s, 300, 700) + s.day * 40) * (1 - careDiscount(s)));
  if (s.health < RULES.doctorBelow && s.cash >= price) s.pending.unshift({ type: 'doctor', price });
}
