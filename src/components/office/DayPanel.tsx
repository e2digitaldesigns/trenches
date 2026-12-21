import { shortMoney } from '../../game/format';
import type { View } from '../../state/view';
import { PlaceButtons } from '../common/PlaceButtons';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './DayPanel.css';
import { DayLine } from './DayLine';

interface Props {
  onOpen: OpenDialog;
  here: View;
  onGo: (view: View) => void;
}

/** Yesterday at a glance, and the button that starts tomorrow. */
export function DayPanel({ onOpen, here, onGo }: Props) {
  const { state: s, play } = useGame();
  const { route, crew, dealers, wages, rent, washed, cleaned } = s.report;
  return (
    <section className="day-panel" aria-label="Your day">
      <h2>The last day</h2>
      <dl>
        <DayLine label="Your old route" amount={route} kind="dirty" />
        <DayLine label="The crew" amount={crew} kind="dirty" />
        {dealers > 0 && <DayLine label="Other dealers" amount={dealers} kind="dirty" />}
        <DayLine label="Wages" amount={-wages} kind="dirty" />
        <DayLine label="Rent" amount={rent} kind="clean" />
        <DayLine label={washed ? `Cleaned from ${shortMoney(washed)}` : 'Cleaned'} amount={cleaned} kind="clean" />
      </dl>
      <button className="hot wide" onClick={() => play({ type: 'endDay' })}>End day</button>
      <PlaceButtons here={here} onGo={onGo} />
      <div className="button-row"><button onClick={() => onOpen({ type: 'endGame' })}>End game</button></div>
      <p className="hint">Stay in and your lieutenant runs your route. Go out and you'll make more yourself, but so will the people looking for you.</p>
    </section>
  );
}
