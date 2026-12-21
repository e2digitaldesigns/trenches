import { useCallback, useState } from 'react';
import { ActiveDialog } from './components/dialogs/ActiveDialog';
import type { DialogRequest } from './components/dialogs/dialogRequest';
import { Header } from './components/Header';
import { IndoorHeader } from './components/IndoorHeader';
import { OfficeView } from './components/office/OfficeView';
import { StatsBar } from './components/panels/StatsBar';
import { StreetView } from './components/StreetView';
import { WallView } from './components/wall/WallView';
import { isBoss } from './game/estate/properties';
import { onWall } from './game/wall/stocks';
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
  const boss = isBoss(state);
  // Until you get there, everywhere you haven't earned looks like the place before it.
  const place: View = !boss ? 'street' : view === 'wall' && !onWall(state) ? 'office' : view;

  return (
    <>
      {place === 'street' ? <Header onOpen={setRequest} /> : <IndoorHeader place={place} onOpen={setRequest} />}
      <StatsBar place={place} />
      {place === 'office' && <OfficeView onOpen={setRequest} onGo={goTo} />}
      {place === 'wall' && <WallView onOpen={setRequest} onGo={goTo} />}
      {place === 'street' && <StreetView onOpen={setRequest} onGo={goTo} />}
      <ActiveDialog request={request} onOpen={setRequest} onClose={close} />
    </>
  );
}
