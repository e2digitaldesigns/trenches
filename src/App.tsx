import { useCallback, useState } from 'react';
import { CrewPanel } from './components/crew/CrewPanel';
import { ActiveDialog } from './components/dialogs/ActiveDialog';
import type { DialogRequest } from './components/dialogs/dialogRequest';
import { Header } from './components/Header';
import { BasePanel } from './components/panels/BasePanel';
import { EventLog } from './components/panels/EventLog';
import { MarketPanel } from './components/panels/MarketPanel';
import { StatsBar } from './components/panels/StatsBar';
import { TravelPanel } from './components/panels/TravelPanel';
import './App.css';

interface Props {
  firstVisit: boolean;
}

export function App({ firstVisit }: Props) {
  const [request, setRequest] = useState<DialogRequest | null>(firstVisit ? { type: 'welcome' } : null);
  const close = useCallback(() => setRequest(null), []);

  return (
    <>
      <Header onOpen={setRequest} />
      <StatsBar />
      <main>
        <MarketPanel onOpen={setRequest} />
        <aside>
          <TravelPanel onOpen={setRequest} />
          <BasePanel onOpen={setRequest} />
          <CrewPanel onOpen={setRequest} />
        </aside>
        <EventLog onOpen={setRequest} />
      </main>
      <ActiveDialog request={request} onOpen={setRequest} onClose={close} />
    </>
  );
}
