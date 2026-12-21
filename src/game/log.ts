import { RULES } from './config/rules';
import type { GameState, Tone } from './types';

export function say(s: GameState, text: string, tone: Tone = '') {
  s.log.unshift({ day: s.day, text, tone });
  s.log.length = Math.min(s.log.length, RULES.logKeep);
}
