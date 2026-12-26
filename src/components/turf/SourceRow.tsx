import { money } from '../../game/format';
import { askAgainOn, canAskSource, sourcePrice } from '../../game/turf/sources';
import type { PlaceId, Source, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import { sourceText } from './sourceText';

interface Props {
  place: PlaceId;
  turf: Turf;
  from: Source;
}

/** One person you could ask, what they know, and when you can ask them. */
export function SourceRow({ place, turf, from }: Props) {
  const { state: s, play } = useGame();
  const { name, about, ask } = sourceText(s, place, from);
  const waiting = turf.asked?.[from];
  const cost = sourcePrice(s, from);
  const again = askAgainOn(s, turf, from);
  const status = waiting ? `You asked. You should hear something by day ${waiting.due}.`
    : s.day < again ? `${from === 'hood' ? 'People there will talk' : "You can ask about a crew"} again on day ${again}.`
      : from === 'consigliere' && s.sitDowns.away ? `Away at a sit-down until day ${s.sitDowns.away.backOn}.` : null;
  return (
    <div className="source">
      <p><b>{name}</b></p>
      <p>{about}</p>
      {status ? <small>{status}</small>
        : canAskSource(s, place, turf, from) && <button disabled={s.cash + s.bank < cost} onClick={() => play({ type: 'askSource', place, from })}>{ask}{cost ? `, ${money(cost)}` : ''}</button>}
    </div>
  );
}
