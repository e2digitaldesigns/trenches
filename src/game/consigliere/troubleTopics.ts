import { CONSIGLIERE } from '../config/consigliere';
import { BODEGAS } from '../config/bodegas';
import { RAT } from '../config/rat';
import { RUSK } from '../config/rusk';
import { strongest } from '../crew/muscle';
import { money } from '../format';
import { makeUpCost } from '../rusk/answer';
import { askCost, canReplaceRusk } from '../town/rat';
import { makeRightCost } from '../town/wronged';
import { yourBodegas } from '../town/bodegas';
import { causesIn } from '../config/causes';
import { localRespect } from '../respect';
import { isEndless } from '../selectors';
import { causeAgain, causeAsk } from '../town/causes';
import type { GameState, Tip } from '../types';

/** She brings up respect when it's under this. */
const RESPECT_ADVICE_BELOW = 5;
import type { Answers } from './topics';

/** Somebody set you up. Find out who before you do anything, then hit back hard enough to send a message. */
export function aboutSetUp(s: GameState): Answers | null {
  const setUp = s.town.setUp;
  if (!setUp) return null;
  const { owner } = BODEGAS[setUp.place]!;
  const drop: Tip = { text: 'Let it go. It was one load, and chasing it brings more heat than it\'s worth.', move: { type: 'rat', action: 'drop' } };
  if (!setUp.suspect) {
    return {
      good: { text: `Somebody set you up, and the street is watching what you do about it. Spend ${money(askCost(s))} and find out who before you move on anybody.`, move: { type: 'rat', action: 'ask' } },
      bad: drop,
    };
  }
  if (setUp.suspect === 'owner') {
    const muscle = strongest(s);
    const arm: Tip = muscle
      ? { text: `Send ${muscle.name} to break ${owner}'s arm. He pays some of it back, the street gets the message, and nobody has to die over it.`, move: { type: 'rat', action: 'hurt', how: 'arm' } }
      : { text: 'Hire some muscle first. You can\'t send a message with nobody to carry it.' };
    const kill: Tip = muscle
      ? { text: `Have ${muscle.name} kill ${owner}. Nobody will ever cross you again.`, move: { type: 'rat', action: 'hurt', how: 'kill' } }
      : drop;
    return { good: arm, bad: kill };
  }
  const tape: Tip = s.rusk.leverage >= RAT.tapeLeverage
    ? { text: 'It was Rusk. You have the tape on him: remind him, quietly, and he gives it all back. A cop who owes you is worth more than a dead one.', move: { type: 'rat', action: 'tape' } }
    : canReplaceRusk(s)
      ? { text: 'It was Rusk, and you don\'t have enough on him yet. Hold the bag next time he asks, or wear a wire. Get the upper hand, then make him pay it back.' }
      : { text: 'It was Rusk. You can\'t kill him yet: without him nobody at the precinct looks out for you. Get a city council member or the mayor in your pocket first, so they can put a friendly detective in his place. Until then, get something on him.' };
  const hit: Tip = canReplaceRusk(s)
    ? { text: 'Bring in a hitter from out of town and be done with Rusk.', move: { type: 'rat', action: 'hitter', who: 'philly', how: 'robbery' } }
    : { text: 'Let it go. Rusk is too useful to fight.', move: { type: 'rat', action: 'drop' } };
  return { good: tape, bad: hit };
}

/** You hurt somebody who didn't do it. */
export function aboutWronged(s: GameState): Answers | null {
  const { wronged } = s.town;
  if (!wronged) return null;
  const { owner } = BODEGAS[wronged.place]!;
  const cost = makeRightCost(s, 'bills');
  if (s.cash + s.bank < cost) return null;
  return {
    good: { text: `We got the wrong person. ${money(cost)} covers what we did to ${owner}. Pay it before somebody starts talking.`, move: { type: 'makeRight', how: 'bills' } },
    bad: { text: `We got the wrong person, but ${owner} is too scared to do anything about it. Leave it alone.` },
  };
}

/** An angry Rusk sets you up. Smooth it over before he does it again. */
export function aboutRusk(s: GameState): Answers | null {
  const { rusk } = s;
  if (!rusk.met || rusk.owned || rusk.dead || rusk.mood >= RUSK.angryAt) return null;
  const cost = makeUpCost(s);
  const bodegas = yourBodegas(s).length ? ' He knows about your bodegas, too.' : '';
  return {
    good: { text: `Rusk is angry with you, and angry cops set people up.${bodegas} An envelope, ${money(cost)}, and he cools off.`, move: { type: 'ruskPay', paying: true, makeUp: true } },
    bad: { text: 'Rusk will cool off on his own. Don\'t pay him more than you have to.' },
  };
}

/** Low respect here means more robberies. A gift to the right cause brings it back. */
export function aboutRespect(s: GameState): Answers | null {
  if (!isEndless(s)) return null;
  const here = localRespect(s);
  if (here >= RESPECT_ADVICE_BELOW) return null;
  const cause = causesIn(s.at).find(c => c.gift === 'respect' && s.day >= causeAgain(s, c.key));
  if (!cause) return null;
  const ask = causeAsk(s, cause.key);
  if (s.cash < ask) return null;
  return {
    good: { text: `Your respect here is ${here} of 10, and that's why you keep getting robbed. Give ${money(ask)} to ${cause.name}. People remember who helped.`, move: { type: 'give', cause: cause.key, amount: ask } },
    bad: { text: 'Respect comes back on its own. Keep your money and let people forget.' },
  };
}

/** Too many stars. */
export function aboutStars({ stars }: GameState): Answers | null {
  if (stars < CONSIGLIERE.starsAt) return null;
  return {
    good: { text: `You have ${stars} stars, and that means more stops for you, your runners and your drivers. Give to the Park Kids Fund or the Brooklyn Soup Kitchen to bring them down.` },
    bad: { text: `Don't worry about your ${stars} stars. The cops have bigger problems than you.` },
  };
}
