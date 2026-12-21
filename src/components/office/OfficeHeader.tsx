import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import '../Header.css';
import { OfficeScene } from '../scene/OfficeScene';

interface Props {
  onOpen: OpenDialog;
}

export function OfficeHeader({ onOpen }: Props) {
  const { state } = useGame();
  return (
    <header>
      <OfficeScene />
      <div className="title">
        <h1>Trenchcoat</h1>
        <p>The office, day {state.day}</p>
      </div>
      <div className="header-buttons">
        <button onClick={() => onOpen({ type: 'bestRuns' })}>Best runs</button>
        <button onClick={() => onOpen({ type: 'newGame' })}>New game</button>
      </div>
    </header>
  );
}
