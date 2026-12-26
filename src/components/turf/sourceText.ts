import { DIRTY_COP } from '../../game/config/people';
import { placeById } from '../../game/config/places';
import { RESPECT } from '../../game/config/respect';
import { SOURCES } from '../../game/config/turf';
import { rightOdds } from '../../game/consigliere/advise';
import { wholePercent } from '../../game/format';
import { localRespect } from '../../game/respect';
import { hoodStep } from '../../game/turf/sources';
import type { GameState, PlaceId, Source } from '../../game/types';

/** What the neighborhood knows at your level of respect, and what it takes to hear more. */
function hoodText(s: GameState, place: PlaceId): string {
  const { steps } = SOURCES.hood;
  const step = hoodStep(s, place);
  const respect = `Your respect there is ${localRespect(s, place)} of ${RESPECT.max}`;
  if (!step) return `${respect}. Nobody talks to you until it's ${steps[0].from}.`;
  const know = step.backup ? 'how strong they are, what they make and what their supplier can send' : step.income ? 'how strong they are and what they make' : 'how strong they are';
  const next = steps.find(({ from }) => from > step.from);
  return `${respect}, so people tell you ${know}. Each answer is right about ${wholePercent(step.truth)} of the time.${next ? ` You hear more at ${next.from}.` : ''}`;
}

/** Who you'd be asking, what they know, and what the button says. */
export function sourceText(s: GameState, place: PlaceId, from: Source): { name: string; about: string; ask: string } {
  switch (from) {
    // Nothing here says he lies when he's angry with you. That's for you to work out.
    case 'rusk': return {
      name: DIRTY_COP, ask: 'Ask Rusk',
      about: `He knows what the cops have: how strong they are and what their supplier can send. How good it is depends on how he feels about you.${s.rusk.owned ? '' : ' Asking gives him a little more on you.'}`,
    };
    case 'consigliere': return {
      name: s.consigliere!.name, ask: 'Ask your consigliere',
      about: `Hears how strong they are and what they make. Each answer is right about ${wholePercent(rightOdds(s.consigliere!))} of the time, the same as any other advice.`,
    };
    case 'hood': return { name: `People in ${placeById(place).name.replace('The ', 'the ')}`, ask: 'Ask around the neighborhood', about: hoodText(s, place) };
  }
}
