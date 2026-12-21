import { isBoss } from '../game/estate/properties';
import { useGame } from '../state/useGame';
import { ConsiglierePanel } from './consigliere/ConsiglierePanel';
import { CrewPanel } from './crew/CrewPanel';
import type { OpenDialog } from './dialogs/dialogRequest';
import { BasePanel } from './panels/BasePanel';
import { EventLog } from './panels/EventLog';
import { MarketPanel } from './panels/MarketPanel';
import { PerksPanel } from './panels/PerksPanel';
import { TravelPanel } from './panels/TravelPanel';
import { SuppliersPanel } from './suppliers/SuppliersPanel';

interface Props {
  onOpen: OpenDialog;
  onOffice: () => void;
}

export function StreetView({ onOpen, onOffice }: Props) {
  const { state } = useGame();
  return (
    <main>
      <MarketPanel onOpen={onOpen} />
      <aside>
        {isBoss(state) && <button className="hot" onClick={onOffice}>Back to the office</button>}
        <ConsiglierePanel onOpen={onOpen} />
        <PerksPanel />
        <TravelPanel onOpen={onOpen} />
        <BasePanel onOpen={onOpen} />
        <SuppliersPanel onOpen={onOpen} />
        <CrewPanel onOpen={onOpen} />
      </aside>
      <EventLog onOpen={onOpen} />
    </main>
  );
}
