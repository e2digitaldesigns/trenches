import { isEndless } from '../game/selectors';
import { useGame } from '../state/useGame';
import type { OpenDialog } from './dialogs/dialogRequest';
import './Header.css';
import { OfficeScene } from './scene/OfficeScene';
import { TradingFloorScene } from './scene/TradingFloorScene';

interface Props {
  place: 'office' | 'wall';
  onOpen: OpenDialog;
}

/** The top of the page once you work behind a desk. */
export function IndoorHeader({ place, onOpen }: Props) {
  const { state } = useGame();
  return (
    <header>
      {place === 'wall' ? <TradingFloorScene /> : <OfficeScene />}
      <div className="title">
        <h1>Trenchcoat</h1>
        <p>{place === 'wall' ? 'Wall Street' : 'The office'}, day {state.day}</p>
      </div>
      <div className="header-buttons">
        <button onClick={() => onOpen({ type: 'bestRuns' })}>Best runs</button>
        <button onClick={() => onOpen({ type: 'newGame' })}>New game</button>
        {isEndless(state) && <button onClick={() => onOpen({ type: 'endGame' })}>End game</button>}
      </div>
    </header>
  );
}
