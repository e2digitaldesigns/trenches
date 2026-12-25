import { isBoss } from '../game/estate/properties';
import type { View } from '../state/view';
import { PlaceButtons } from './common/PlaceButtons';
import { useGame } from '../state/useGame';
import { ConsiglierePanel } from './consigliere/ConsiglierePanel';
import { TownPanel } from './town/TownPanel';
import type { OpenDialog } from './dialogs/dialogRequest';
import { BasePanel } from './panels/BasePanel';
import { BodegasPanel } from './town/BodegasPanel';
import { SetUpPanel } from './town/SetUpPanel';
import { SideTabs } from './panels/SideTabs';
import { MarketPanel } from './panels/MarketPanel';
import { PerksPanel } from './panels/PerksPanel';
import { TravelPanel } from './panels/TravelPanel';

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
        <TravelPanel />
        <TownPanel onOpen={onOpen} />
        <BasePanel onOpen={onOpen} />
        <SetUpPanel />
        <BodegasPanel onOpen={onOpen} />
      </aside>
      <ConsiglierePanel onOpen={onOpen} />
      <SideTabs onOpen={onOpen} />
    </main>
  );
}
