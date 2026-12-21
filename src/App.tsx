import { useCallback, useState } from 'react';
import { ActiveDialog } from './components/dialogs/ActiveDialog';
import type { DialogRequest } from './components/dialogs/dialogRequest';
import { Header } from './components/Header';
import { OfficeHeader } from './components/office/OfficeHeader';
import { OfficeView } from './components/office/OfficeView';
import { StatsBar } from './components/panels/StatsBar';
import { StreetView } from './components/StreetView';
import { isBoss } from './game/estate/properties';
import { useGame } from './state/useGame';
import { loadView, saveView, type View } from './state/view';
import './App.css';

interface Props {
  firstVisit: boolean;
}

export function App({ firstVisit }: Props) {
  const { state } = useGame();
  const [request, setRequest] = useState<DialogRequest | null>(firstVisit ? { type: 'welcome' } : null);
  const [view, setView] = useState(loadView);
  const close = useCallback(() => setRequest(null), []);
  const goTo = (next: View) => {
    saveView(next);
    setView(next);
  };
  const inOffice = isBoss(state) && view === 'office';

  return (
    <>
      {inOffice ? <OfficeHeader onOpen={setRequest} /> : <Header onOpen={setRequest} />}
      <StatsBar />
      {inOffice
        ? <OfficeView onOpen={setRequest} onLeave={() => goTo('street')} />
        : <StreetView onOpen={setRequest} onOffice={() => goTo('office')} />}
      <ActiveDialog request={request} onOpen={setRequest} onClose={close} />
    </>
  );
}
