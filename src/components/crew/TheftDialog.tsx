import { CREW } from '../../game/config/crew';
import { RESPECT } from '../../game/config/respect';
import { findRunner } from '../../game/crew/members';
import { money } from '../../game/format';
import type { Theft } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';

interface Props {
  theft: Theft;
}

export function TheftDialog({ theft }: Props) {
  const { state: s, play } = useGame();
  const name = findRunner(s, theft.runner)?.name ?? 'Your runner';
  const half = money(Math.round(theft.amount * CREW.recovered));
  return (
    <Dialog>
      <h2>{name} has been stealing from you</h2>
      <p>{money(theft.amount)} is missing from the books.</p>
      <div className="choices">
        <button onClick={() => play({ type: 'theft', choice: 'forgive' })}>Give them another chance</button>
        <button onClick={() => play({ type: 'theft', choice: 'fire' })}>Fire them, get {half} back</button>
        <button className="hot full" onClick={() => play({ type: 'theft', choice: 'example' })}>Make an example, get it all back</button>
      </div>
      <p className="hint">Another chance makes them more loyal, but the money is gone. Making an example raises your respect, and nobody will steal from you for {RESPECT.scaredDays} days, but it puts a star on you.</p>
    </Dialog>
  );
}
