import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startRun } from './game/run';
import { GameProvider } from './state/GameProvider';
import { loadSavedRun } from './state/savedRun';
import './styles/base.css';

const saved = loadSavedRun();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider initial={saved ?? startRun(30)}>
      <App firstVisit={!saved} />
    </GameProvider>
  </StrictMode>,
);
