import { exposure, guardOf } from '../../game/crew/muscle';
import { runners } from '../../game/crew/members';
import { money } from '../../game/format';
import type { GuardPost } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { Dialog } from '../dialogs/Dialog';
import './GuardDialog.css';
import { runnerStatus } from './runnerStatus';

interface Props {
  id: number;
  onClose: () => void;
}

export function GuardDialog({ id, onClose }: Props) {
  const { state: s, play } = useGame();
  const guard = s.muscle.find(m => m.id === id);
  if (!guard) return null;
  const choices: { who: GuardPost; name: string; note: string }[] = [
    { who: 'you', name: 'You', note: 'Keeps muggers away' },
    ...runners(s).map(r => ({ who: r.id, name: r.name, note: runnerStatus(s, r) })),
  ];
  return (
    <Dialog onClose={onClose}>
      <h2>{guard.name}, muscle</h2>
      <div className="runner-facts"><Rating label="Strength" value={guard.strength} /></div>
      <p>{money(guard.wage)} a day. {guard.guards !== null && `Stops about ${Math.round((1 - exposure(s, guard.guards)) * 100)}% of robberies.`}</p>
      <h3>Who should they guard?</h3>
      <div className="guard-choices">
        {choices.map(({ who, name, note }) => {
          const other = guardOf(s, who);
          return (
            <button key={who} aria-pressed={guard.guards === who} onClick={() => play({ type: 'guard', id, who })}>
              <b>{name}</b><small>{other && other !== guard ? `${note}. Swaps out ${other.name}` : note}</small>
            </button>
          );
        })}
      </div>
      <div className="dialog-buttons">
        <button onClick={() => { play({ type: 'fireMuscle', id }); onClose(); }}>Let them go</button>
        <button className="hot" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}
