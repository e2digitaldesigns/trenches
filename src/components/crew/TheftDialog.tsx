import { CREW } from '../../game/config/crew';
import { RESPECT } from '../../game/config/respect';
import { findRunner } from '../../game/crew/members';
import { money } from '../../game/format';
import type { Theft } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import './TheftDialog.css';

interface Props {
  theft: Theft;
}

export function TheftDialog({ theft }: Props) {
  const { state: s, play } = useGame();
  const name = findRunner(s, theft.runner)?.name ?? 'Your runner';
  const { laidUp, scaredDays, stars } = CREW.roughUp;
  const all = money(theft.amount);
  const half = money(Math.round(theft.amount * CREW.recovered));
  return (
    <Dialog>
      <h2>{name} has been stealing from you</h2>
      <p>{all} is missing from the books.</p>
      <div className="choices">
        <button onClick={() => play({ type: 'theft', choice: 'forgive' })}>Give them another chance</button>
        <button onClick={() => play({ type: 'theft', choice: 'fire' })}>Fire them, get {half} back</button>
        <button onClick={() => play({ type: 'theft', choice: 'roughUp' })}>Rough them up, get {all} back</button>
        <button onClick={() => play({ type: 'theft', choice: 'example' })}>Run them out of town, get {all} back</button>
      </div>
      <ul className="outcomes">
        <li><b>Another chance.</b> They get more loyal, but the money is gone.</li>
        <li><b>Fire them.</b> They're gone, and nobody else learns anything.</li>
        <li><b>Rough them up.</b> Nobody steals from you for {scaredDays} days, and you get {stars} stars. They stay, but can't work for {laidUp} days and hold a grudge.</li>
        <li><b>Run them out of town.</b> Nobody steals from you for {RESPECT.scaredDays} days, and you get 1 star.</li>
      </ul>
    </Dialog>
  );
}
