import { maxHealth } from './selectors';
import { RULES } from './config/rules';
import { book } from './ledger';
import { say } from './log';
import type { GameState, Offer } from './types';

export function answerOffer(s: GameState, offer: Offer, yes: boolean): boolean {
  if (yes && s.cash < offer.price) return false;
  s.pending.shift();
  if (!yes) return true;
  s.cash -= offer.price;
  book(s, offer.type === 'doctor' ? 'health' : 'gear', -offer.price);
  if (offer.type === 'coat') {
    s.space += RULES.coatBonus;
    say(s, `New coat. ${RULES.coatBonus} more pockets.`, 'good');
  } else if (offer.type === 'gun') {
    s.guns++;
    say(s, 'You bought a gun.');
  } else {
    s.health = maxHealth(s);
    say(s, 'The doctor patched you up, no questions asked.', 'good');
  }
  return true;
}
