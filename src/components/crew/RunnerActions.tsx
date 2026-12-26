import { CREW } from '../../game/config/crew';
import { canPromote, goodDaysLeft } from '../../game/crew/promotion';
import { nextShare } from '../../game/crew/roster';
import { percent } from '../../game/format';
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
  const wait = goodDaysLeft(r);
  return (
    <>
      <div className="choices">
        <button onClick={act('checkBooks')}>Check the books</button>
        <button disabled={r.share >= CREW.shareMax} onClick={() => play({ type: 'raise', id: r.id })}>Raise to {percent(nextShare(r))}</button>
        {r.post && <button onClick={() => play({ type: 'recall', id: r.id })}>Bring them in</button>}
        <button onClick={act('fire')}>Let them go</button>
        {canPromote(s, r) && <button className="hot full" onClick={act('promote')}>Make them your lieutenant</button>}
      </div>
      <p className="hint">
        Checking the books takes a day, and honest people don't like it. A bigger percentage makes anyone more loyal.
        {s.lieutenant === null && wait > 0 && ` ${wait} more good day${wait > 1 ? 's' : ''} on the corner, and they could be your lieutenant.`}
        {canPromote(s, r) && " A lieutenant leaves the corner and takes a cut of everything the crew sells. In return everyone sells more, steals less, and gets bailed out for you."}
        {canPromote(s, r) && (s.consigliere ? ` ${s.consigliere.name} tells you when somebody is ready.` : ' They sell well, and that\'s all you know. A consigliere can tell you who\'s really ready.')}
      </p>
    </>
  );
}
