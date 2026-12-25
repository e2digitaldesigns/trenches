import { useGame } from '../../state/useGame';
import { Tabs, type Tab } from '../common/Tabs';
import { supplies } from '../../game/suppliers/deal';
import { CrewPanel } from '../crew/CrewPanel';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { RuskPanel } from '../rusk/RuskPanel';
import { TurfPanel } from '../turf/TurfPanel';
import { SuppliersPanel } from '../suppliers/SuppliersPanel';
import { EventLog } from './EventLog';
import './SideTabs.css';

interface Props {
  onOpen: OpenDialog;
}

/** Word on the street, your crew, the other crews and your suppliers share one column, so nothing pushes the page down. */
export function SideTabs({ onOpen }: Props) {
  const { state: s } = useGame();
  if (s.stage === 'street') return <EventLog onOpen={onOpen} />;
  const tabs: Tab[] = [
    { name: 'The street', content: <EventLog onOpen={onOpen} bare /> },
    { name: 'Your crew', content: <CrewPanel onOpen={onOpen} /> },
    { name: 'Other crews', content: <TurfPanel /> },
  ];
  if (supplies(s).length) tabs.push({ name: 'Suppliers', content: <SuppliersPanel onOpen={onOpen} /> });
  if (s.rusk.met) tabs.push({ name: 'Rusk', content: <RuskPanel /> });
  return (
    <section className="log side-tabs" aria-label="The street, your crew, the other crews and your suppliers">
      <Tabs label="What to show" tabs={tabs} />
    </section>
  );
}
