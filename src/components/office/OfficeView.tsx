import type { OpenDialog } from '../dialogs/dialogRequest';
import { ConsiglierePanel } from '../consigliere/ConsiglierePanel';
import { CrewPanel } from '../crew/CrewPanel';
import { EventLog } from '../panels/EventLog';
import { PerksPanel } from '../panels/PerksPanel';
import { CityMap } from './CityMap';
import { DayPanel } from './DayPanel';
import { CleaningPanel } from './CleaningPanel';
import { SuppliersPanel } from '../suppliers/SuppliersPanel';
import './OfficeView.css';

interface Props {
  onOpen: OpenDialog;
  onLeave: () => void;
}

export function OfficeView({ onOpen, onLeave }: Props) {
  return (
    <main className="office">
      <CityMap onOpen={onOpen} />
      <aside>
        <DayPanel onLeave={onLeave} onOpen={onOpen} />
        <ConsiglierePanel onOpen={onOpen} />
        <PerksPanel />
        <CleaningPanel />
        <SuppliersPanel onOpen={onOpen} />
        <CrewPanel onOpen={onOpen} />
      </aside>
      <EventLog onOpen={onOpen} />
    </main>
  );
}
