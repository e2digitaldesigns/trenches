import { placeById } from '../../game/config/places';
import { spotsIn } from '../../game/config/town';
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
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
