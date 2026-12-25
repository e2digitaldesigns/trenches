import { placeById } from '../../game/config/places';
import { causesIn } from '../../game/config/causes';
import { spotsIn } from '../../game/config/town';
import { hasPull } from '../../game/town/causes';
import { CauseRow } from './CauseRow';
import { localRespect } from '../../game/respect';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { SpotRow } from './SpotRow';
import './TownDialog.css';

interface Props {
  onOpen: OpenDialog;
  onClose: () => void;
}

/** The places in the borough you're in. */
export function TownDialog({ onOpen, onClose }: Props) {
  const { state: s } = useGame();
  const here = placeById(s.at);
  return (
    <Dialog onClose={onClose}>
      <h2>Around {here.name.replace('The ', 'the ')}</h2>
      <p>Your respect here is {localRespect(s)} of 10.</p>
      <div className="spots">{spotsIn(s.at).map(spot => <SpotRow key={`${spot.id}-${spot.name}`} spot={spot} onOpen={onOpen} />)}</div>
      <h3>Causes and campaigns</h3>
      <div className="spots">{causesIn(s.at).map(cause => <CauseRow key={cause.key} cause={cause} onOpen={onOpen} />)}</div>
      {hasPull(s) && <p className="hint">Somebody in office here owes you. Cops go easier on you and your runners in this borough.</p>}
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
