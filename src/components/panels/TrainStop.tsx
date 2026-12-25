import type { CSSProperties } from 'react';
import type { Place } from '../../game/config/places';
import { localRespect } from '../../game/respect';
import { isEndless, isLastDay } from '../../game/selectors';
import { useGame } from '../../state/useGame';

interface Props {
  place: Place;
}

export function TrainStop({ place }: Props) {
  const { state: s, play } = useGame();
  const here = place.id === s.at;
  return (
    <button
      style={{ '--line-color': place.color } as CSSProperties}
      aria-current={here || undefined}
      disabled={here || isLastDay(s)}
      onClick={() => play({ type: 'travel', to: place.id })}
    >
      <em>{place.line}</em>{place.name}{isEndless(s) && <small className="stop-respect" title="Your respect here, out of 10">{localRespect(s, place.id)}</small>}
    </button>
  );
}
