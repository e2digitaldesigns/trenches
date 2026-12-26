import { useGame } from '../../state/useGame';
import { Tabs, type Tab } from '../common/Tabs';
import { supplies } from '../../game/suppliers/deal';
import { CrewPanel } from '../crew/CrewPanel';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { RuskPanel } from '../rusk/RuskPanel';
import { TurfPanel } from '../turf/TurfPanel';
import { SuppliersPanel } from '../suppliers/SuppliersPanel';
import { needsAction } from '../../game/needsAction';
import { ActionPanel } from './ActionPanel';
import { EventLog } from './EventLog';
import './SideTabs.css';

interface Props {
  onOpen: OpenDialog;
}

/** What needs you, word on the street, your crew, rival crews, suppliers and Rusk share one column, so nothing pushes the page down. */
export function SideTabs({ onOpen }: Props) {
  const { state: s } = useGame();
  if (s.stage === 'street') return <EventLog onOpen={onOpen} />;
  const tabs: Tab[] = [
    { name: needsAction(s) ? 'Action •' : 'Action', content: <ActionPanel onOpen={onOpen} /> },
    { name: 'Streets', content: <EventLog onOpen={onOpen} bare /> },
    { name: 'Crew', content: <CrewPanel onOpen={onOpen} /> },
    { name: 'Rivals', content: <TurfPanel onOpen={onOpen} /> },
  ];
  if (supplies(s).length) tabs.push({ name: 'Suppliers', content: <SuppliersPanel onOpen={onOpen} /> });
  if (s.rusk.met) tabs.push({ name: 'Rusk', content: <RuskPanel /> });
  return (
    <section className="log side-tabs" aria-label="Action, streets, crew and rivals">
      <Tabs label="What to show" tabs={tabs} start={needsAction(s) ? 0 : 1} />
    </section>
  );
}
