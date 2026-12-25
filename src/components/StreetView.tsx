import { isBoss } from '../game/estate/properties';
import type { View } from '../state/view';
import { PlaceButtons } from './common/PlaceButtons';
import { useGame } from '../state/useGame';
import { ConsiglierePanel } from './consigliere/ConsiglierePanel';
import { CrewPanel } from './crew/CrewPanel';
import { TownPanel } from './town/TownPanel';
import { TurfPanel } from './turf/TurfPanel';
import { RuskPanel } from './rusk/RuskPanel';
import type { OpenDialog } from './dialogs/dialogRequest';
import { BasePanel } from './panels/BasePanel';
import { EventLog } from './panels/EventLog';
import { MarketPanel } from './panels/MarketPanel';
import { PerksPanel } from './panels/PerksPanel';
import { TravelPanel } from './panels/TravelPanel';
import { SuppliersPanel } from './suppliers/SuppliersPanel';

interface Props {
  onOpen: OpenDialog;
  onGo: (view: View) => void;
}

export function StreetView({ onOpen, onGo }: Props) {
  const { state } = useGame();
  return (
    <main>
      <MarketPanel onOpen={onOpen} />
      <aside>
        {isBoss(state) && <PlaceButtons here="street" onGo={onGo} />}
        <PerksPanel />
        <TravelPanel onOpen={onOpen} />
        <TownPanel onOpen={onOpen} />
        <BasePanel onOpen={onOpen} />
        <SuppliersPanel onOpen={onOpen} />
        <CrewPanel onOpen={onOpen} />
        <TurfPanel />
        <RuskPanel />
      </aside>
      <ConsiglierePanel onOpen={onOpen} />
      <EventLog onOpen={onOpen} />
    </main>
  );
}
