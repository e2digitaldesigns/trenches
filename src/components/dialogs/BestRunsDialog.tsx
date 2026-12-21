import { useState } from 'react';
import { MODE_ORDER, MODES } from '../../game/config/modes';
import { useGame } from '../../state/useGame';
import './BestRunsDialog.css';
import { BestRunsList } from './BestRunsList';
import { Dialog } from './Dialog';

interface Props {
  onClose: () => void;
}

export function BestRunsDialog({ onClose }: Props) {
  const [days, setDays] = useState(useGame().state.days);
  return (
    <Dialog onClose={onClose}>
      <h2>Best runs</h2>
      <div className="tabs">
        {MODE_ORDER.map(d => <button key={d} aria-pressed={d === days} onClick={() => setDays(d)}>{MODES[d].label}</button>)}
      </div>
      <BestRunsList days={days} />
      <div className="dialog-buttons"><button onClick={onClose}>Close</button></div>
    </Dialog>
  );
}
