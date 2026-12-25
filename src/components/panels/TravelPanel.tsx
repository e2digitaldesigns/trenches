import { PLACES } from '../../game/config/places';
import { isEndless, isLastDay, place } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { TrainStop } from './TrainStop';
import './TravelPanel.css';

const charityStops = PLACES.filter(p => p.charity).map(p => p.name).join(' or ');

interface Props {
  onOpen: OpenDialog;
}

export function TravelPanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  const last = isLastDay(s);
  return (
    <section aria-label="Travel">
      <h2>{last ? 'Last day. Sell everything.' : 'Take the train'}</h2>
      <div className="stops">{PLACES.map(p => <TrainStop key={p.id} place={p} />)}</div>
      {last
        ? <button className="hot wide" onClick={() => play({ type: 'finish' })}>Finish the run</button>
        : <p className="hint">Each ride takes a day.{isEndless(s) && ' The number on each stop is your respect there, out of 10. Muggers and robbers go by it.'}</p>}
      {s.stars > 0 && !place(s).charity && (
        <p className="hint">You're wanted, so cops are more likely to find you. Donate to a charity in {charityStops} to cool off.</p>
      )}
      {isEndless(s) && <button className="wide" onClick={() => onOpen({ type: 'endGame' })}>End game</button>}
    </section>
  );
}
