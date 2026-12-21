import type { OpenDialog } from '../dialogs/dialogRequest';
import { CrewPanel } from '../crew/CrewPanel';
import { EventLog } from '../panels/EventLog';
import { CityMap } from './CityMap';
import { DayPanel } from './DayPanel';
import { CleaningPanel } from './CleaningPanel';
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
        <CleaningPanel />
        <CrewPanel onOpen={onOpen} />
      </aside>
      <EventLog onOpen={onOpen} />
    </main>
  );
}
