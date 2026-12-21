import { stashRoom } from '../../game/selectors';
import { supplies } from '../../game/suppliers/deal';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { SupplierRow } from './SupplierRow';

interface Props {
  onOpen: OpenDialog;
}

/** Appears once the first supplier has called. */
export function SuppliersPanel({ onOpen }: Props) {
  const { state: s } = useGame();
  const known = supplies(s);
  if (!known.length) return null;
  const buying = known.some(supply => supply.deal);
  return (
    <section aria-label="Suppliers">
      <h2>Suppliers</h2>
      {known.map(supply => <SupplierRow key={supply.good} supply={supply} onOpen={onOpen} />)}
      {buying && <p className="hint">Orders go to your stash, which has {stashRoom(s)} of {s.stashSpace} spaces free.</p>}
    </section>
  );
}
