import { MUSCLE } from '../../game/config/muscle';
import { guardJob } from '../../game/crew/guardJob';
import { assignedTo, canGuard, exposure, guardPlace, guardsOf } from '../../game/crew/muscle';
import { points } from '../../game/crew/ratings';
import { runners } from '../../game/crew/members';
import { money } from '../../game/format';
import type { GuardPost } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import './GuardDialog.css';
import { HomeLine } from './HomeLine';
import { PersonRatings } from './PersonRatings';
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
    ...s.drivers.map(d => ({ who: d.id, name: d.name, note: 'Driver' })),
  ];
  const job = guardJob(s, guard);
  return (
    <Dialog onClose={onClose}>
      <h2>{guard.name}, muscle</h2>
      <div className="runner-facts"><PersonRatings role="muscle" ability={guard.strength} person={guard} /><HomeLine person={guard} at={guardPlace(s, guard)} /></div>
      <p>{money(guard.wage)} a day, plus {Math.round(points(guard.strength) * MUSCLE.cutPerStrength * 100)}% of any money they save or get back. {job ? `${job}. ${guard.watching ? 'Pick somebody else below and that runner is on their own.' : 'Not guarding anyone until then.'}` : guard.guards !== null && `${guardsOf(s, guard.guards).length > 1 ? 'Together, their guards stop' : 'Stops'} about ${Math.round((1 - exposure(s, guard.guards)) * 100)}% of robberies.`}</p>
      <p className="hint">{guard.strength < guard.potential ? 'Every robber they stop or catch makes them stronger. The daily wage stays the same.' : 'As strong as they get.'}</p>
      <h3>Who should they guard?</h3>
      <div className="guard-choices">
        {choices.map(({ who, name, note }) => {
          const mine = guard.guards === who;
          const count = assignedTo(s, who).length;
          return (
            <button key={who} aria-pressed={mine} disabled={!mine && !canGuard(s, who)} onClick={() => play({ type: 'guard', id, who: mine ? null : who })}>
              <b>{name}</b><small>{note}. {count} of {MUSCLE.perPerson} guards</small>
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
