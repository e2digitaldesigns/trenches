import { isEndless, place, room } from '../game/selectors';
import { useGame } from '../state/useGame';
import type { OpenDialog } from './dialogs/dialogRequest';
import './Header.css';
import { StreetScene } from './scene/StreetScene';

interface Props {
  onOpen: OpenDialog;
}

export function Header({ onOpen }: Props) {
  const { state } = useGame();
  return (
    <header>
      <StreetScene place={place(state)} fullness={1 - room(state) / state.space} />
      <div className="title">
        <h1>Trenchcoat</h1>
        <p>{place(state).name}, day {state.day}</p>
      </div>
      <div className="header-buttons">
        <button onClick={() => onOpen({ type: 'bestRuns' })}>Best runs</button>
        <button onClick={() => onOpen({ type: 'newGame' })}>New game</button>
        {isEndless(state) && <button onClick={() => onOpen({ type: 'endGame' })}>End game</button>}
      </div>
    </header>
  );
}
