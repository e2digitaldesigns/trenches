import { MODE_ORDER, MODES } from '../../game/config/modes';
import { useGame } from '../../state/useGame';
import './GameLengths.css';

interface Props {
  onPicked: () => void;
}

export function GameLengths({ onPicked }: Props) {
  const { start } = useGame();
  return (
    <div className="lengths">
      {MODE_ORDER.map(days => (
        <button key={days} onClick={() => { start(days); onPicked(); }}>
          <b>{MODES[days].label}</b><span>{MODES[days].blurb}</span>
        </button>
      ))}
    </div>
  );
}
