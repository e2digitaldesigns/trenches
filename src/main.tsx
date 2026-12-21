import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startRun } from './game/run';
import { AlertsProvider } from './state/AlertsProvider';
import { GameProvider } from './state/GameProvider';
import { loadSavedRun } from './state/savedRun';
import './styles/base.css';

const saved = loadSavedRun();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider initial={saved ?? startRun(30)}>
      <AlertsProvider>
        <App firstVisit={!saved} />
      </AlertsProvider>
    </GameProvider>
  </StrictMode>,
);
