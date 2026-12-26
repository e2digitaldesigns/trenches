import { SOURCE_ORDER, hasSource } from '../../game/turf/sources';
import type { PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import './AskSources.css';
import { SourceRow } from './SourceRow';

interface Props {
  place: PlaceId;
  turf: Turf;
}

/** Everyone you could ask about a crew besides putting money on the street. */
export function AskSources({ place, turf }: Props) {
  const { state: s } = useGame();
  return (
    <>
      <h3>Ask somebody you know</h3>
      <div className="sources">{SOURCE_ORDER.filter(from => hasSource(s, from)).map(from => <SourceRow key={from} place={place} turf={turf} from={from} />)}</div>
    </>
  );
}
