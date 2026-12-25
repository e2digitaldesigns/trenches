import { useGame } from '../../state/useGame';
import { Tabs, type Tab } from '../common/Tabs';
import { CrewPanel } from '../crew/CrewPanel';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { TurfPanel } from '../turf/TurfPanel';
import { EventLog } from './EventLog';
import './SideTabs.css';

interface Props {
  onOpen: OpenDialog;
}

/** Word on the street, your crew and the other crews share one column, so nothing pushes the page down. */
export function SideTabs({ onOpen }: Props) {
  const { state: s } = useGame();
  if (s.stage === 'street') return <EventLog onOpen={onOpen} />;
  const tabs: Tab[] = [
    { name: 'The street', content: <EventLog onOpen={onOpen} bare /> },
    { name: 'Your crew', content: <CrewPanel onOpen={onOpen} /> },
    { name: 'Other crews', content: <TurfPanel /> },
  ];
  return (
    <section className="log side-tabs" aria-label="The street, your crew and the other crews">
      <Tabs label="What to show" tabs={tabs} />
    </section>
  );
}
