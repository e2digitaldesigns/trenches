import { Dialog } from './Dialog';
import { GameLengths } from './GameLengths';

interface Props {
  /** True when a run is already going. */
  playing?: boolean;
  onClose: () => void;
}

export function NewGameDialog({ playing = false, onClose }: Props) {
  return (
    <Dialog onClose={onClose}>
      <h2>{playing ? 'Start a new game?' : 'How long do you want to play?'}</h2>
      {playing && <p>Your current run will be lost.</p>}
      <GameLengths onPicked={onClose} />
      {playing && <div className="dialog-buttons"><button onClick={onClose}>Keep playing</button></div>}
    </Dialog>
  );
}
