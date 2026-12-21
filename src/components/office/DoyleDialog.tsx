import { IRS } from '../../game/config/trouble';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { DoyleScene } from '../scene/DoyleScene';

/** Her first visit. Nothing to decide yet. */
export function DoyleDialog() {
  const { play } = useGame();
  return (
    <Dialog>
      <DoyleScene />
      <h2>{IRS.agent}, IRS</h2>
      <p>She's quiet, polite, and early. She says your laundromats must have the cleanest clothes in New York, and that she just wanted to put a face to the numbers.</p>
      <div className="dialog-buttons"><button className="hot" onClick={() => play({ type: 'continue' })}>Show her out</button></div>
      <p className="hint">Watch the IRS meter. It climbs when you push your businesses hard and drops when you go easy. Let it get high and she'll come back to audit you. She can't be bribed.</p>
    </Dialog>
  );
}
