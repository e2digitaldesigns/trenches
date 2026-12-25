import type { View } from '../../state/view';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { ConsiglierePanel } from '../consigliere/ConsiglierePanel';
import { RuskPanel } from '../rusk/RuskPanel';
import { SideTabs } from '../panels/SideTabs';
import { HomeBasePanel } from '../panels/HomeBasePanel';
import { PerksPanel } from '../panels/PerksPanel';
import { CityMap } from './CityMap';
import { DayPanel } from './DayPanel';
import { MarketNewsPanel } from './MarketNewsPanel';
import { CleaningPanel } from './CleaningPanel';
import { SuppliersPanel } from '../suppliers/SuppliersPanel';
import './OfficeView.css';

interface Props {
  onOpen: OpenDialog;
  onGo: (view: View) => void;
}

export function OfficeView({ onOpen, onGo }: Props) {
  return (
    <main className="office">
      <CityMap onOpen={onOpen} />
      <aside>
        <DayPanel here="office" onGo={onGo} onOpen={onOpen} />
        <PerksPanel />
        <HomeBasePanel title="Bank and stash" onOpen={onOpen} />
        <MarketNewsPanel />
        <CleaningPanel />
        <SuppliersPanel onOpen={onOpen} />
        <RuskPanel />
      </aside>
      <ConsiglierePanel onOpen={onOpen} />
      <SideTabs onOpen={onOpen} />
    </main>
  );
}
