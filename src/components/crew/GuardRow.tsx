import { findRunner } from '../../game/crew/members';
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
  const who = guards === 'you' ? 'you' : guards === null ? '' : findRunner(s, guards)?.name;
  return (
    <button className="runner-row" onClick={() => onOpen({ type: 'guard', id: guard.id })}>
      <span><b>{guard.name}</b><small className={who ? undefined : 'idle'}>{who ? `Muscle, guarding ${who}` : 'Muscle, needs someone to guard'}</small></span>
    </button>
  );
}
