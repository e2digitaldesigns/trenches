import { placeById } from '../../game/config/places';
import { causesIn } from '../../game/config/causes';
import { spotsIn } from '../../game/config/town';
import { listNames } from '../../game/format';
import { isEndless } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';

interface Props {
  onOpen: OpenDialog;
}

/** A way into the places of the borough you're in. Endless games only. */
export function TownPanel({ onOpen }: Props) {
  const { state: s } = useGame();
  if (!isEndless(s)) return null;
  const spots = spotsIn(s.at);
  return (
    <section aria-label="Around here">
      <h2>Around {placeById(s.at).name.replace('The ', 'the ')}</h2>
      <p className="hint">{listNames(spots.map(spot => spot.name))}, and {causesIn(s.at).length} causes that would welcome your money.</p>
      <div className="button-row"><button className="wide" onClick={() => onOpen({ type: 'town' })}>Look around</button></div>
    </section>
  );
}
