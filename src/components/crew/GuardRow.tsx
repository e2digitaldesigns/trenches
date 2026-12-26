import { guardJob } from '../../game/crew/guardJob';
import { crewName } from '../../game/crew/muscle';
import type { Guard } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './RunnerRow.css';

interface Props {
  guard: Guard;
  onOpen: OpenDialog;
}

export function GuardRow({ guard, onOpen }: Props) {
  const { state: s } = useGame();
  const { guards } = guard;
  const who = guards === 'you' ? 'you' : guards === null ? '' : crewName(s, guards);
  const job = guardJob(s, guard);
  return (
    <button className="runner-row" onClick={() => onOpen({ type: 'guard', id: guard.id })}>
      <b>{guard.name}</b>
      <small className={who || job ? undefined : 'idle'}>{job ?? (who ? `Guarding ${who}, strength ${guard.strength}` : 'Needs someone to guard')}</small>
    </button>
  );
}
