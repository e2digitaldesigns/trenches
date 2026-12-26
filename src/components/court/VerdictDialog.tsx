import { Dialog } from '../dialogs/Dialog';
import { ArrestScene } from '../scene/ArrestScene';
import { FineBox } from './FineBox';

/** You lost. Bring the fine down if you can, then pay it. */
export function VerdictDialog() {
  return (
    <Dialog>
      <ArrestScene />
      <h2>Guilty</h2>
      <p>The jury took an hour, and most of that was lunch. Pay the fine and the case is over. Before you do, this is a good time to call anybody who owes you.</p>
      <FineBox />
    </Dialog>
  );
}
