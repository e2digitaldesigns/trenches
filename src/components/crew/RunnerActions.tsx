import { CREW } from '../../game/config/crew';
import { canPromote, daysWorked } from '../../game/crew/promotion';
import { nextWage } from '../../game/crew/roster';
import { shortMoney } from '../../game/format';
import type { Runner } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  runner: Runner;
  onDone: () => void;
}

export function RunnerActions({ runner: r, onDone }: Props) {
  const { state: s, play } = useGame();
  const act = (type: 'fire' | 'checkBooks' | 'promote') => () => {
    play({ type, id: r.id });
    onDone();
  };
  const wait = CREW.lieutenantAfter - daysWorked(s, r);
  return (
    <>
      <div className="choices">
        <button onClick={act('checkBooks')}>Check the books</button>
        <button onClick={() => play({ type: 'raise', id: r.id })}>Raise to {shortMoney(nextWage(r.wage))}</button>
        {r.post && <button onClick={() => play({ type: 'recall', id: r.id })}>Bring them in</button>}
        <button onClick={act('fire')}>Let them go</button>
        {canPromote(s, r) && <button className="hot full" onClick={act('promote')}>Make them your lieutenant</button>}
      </div>
      <p className="hint">
        Checking the books takes a day, and honest people don't like it. A raise makes anyone more loyal.
        {s.lieutenant === null && wait > 0 && ` They can be your lieutenant in ${wait} day${wait > 1 ? 's' : ''}.`}
        {canPromote(s, r) && " A lieutenant leaves the corner, costs double, and takes a cut. In return everyone earns more, steals less, and gets bailed out for you."}
      </p>
    </>
  );
}
