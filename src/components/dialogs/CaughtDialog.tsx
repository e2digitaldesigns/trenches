import { RESPECT } from '../../game/config/respect';
import { findRunner } from '../../game/crew/members';
import type { Caught } from '../../game/types';
import { useGame } from '../../state/useGame';
import { CornerScene } from '../scene/CornerScene';
import { Dialog } from './Dialog';

interface Props {
  caught: Caught;
}

export function CaughtDialog({ caught: { victim } }: Props) {
  const { state: s, play } = useGame();
  const runner = victim === null ? undefined : findRunner(s, victim);
  return (
    <Dialog>
      <CornerScene />
      <h2>You have the thief</h2>
      <p>You got your things back, and the whole block is waiting to hear what happens next.</p>
      <div className="dialog-buttons">
        <button className="hot" onClick={() => play({ type: 'caught', choice: 'example' })}>Make an example</button>
        <button onClick={() => play({ type: 'caught', choice: 'letOff' })}>Let them walk</button>
      </div>
      <p className="hint">
        An example raises {runner ? `${runner.name}'s reputation and your respect` : 'your respect'}, and nobody will try to steal from you for {RESPECT.scaredDays} days. It also puts a star on you. If you let them walk, nothing changes.
      </p>
    </Dialog>
  );
}
