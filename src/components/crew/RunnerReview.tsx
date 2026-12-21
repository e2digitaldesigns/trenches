import { reviewRunner, type Finding } from '../../game/crew/review';
import { nextShare } from '../../game/crew/roster';
import { percent } from '../../game/format';
import type { Runner } from '../../game/types';
import { useGame } from '../../state/useGame';
import './RunnerReview.css';

interface Props {
  runner: Runner;
  onDone: () => void;
}

/** What's holding them back, with a button for whatever would help. */
export function RunnerReview({ runner: r, onDone }: Props) {
  const { state: s, play } = useGame();
  const findings = reviewRunner(s, r);
  if (!findings.length) return null;

  const button = (fix: Finding['fix']) => {
    switch (fix) {
      case 'checkBooks': return <button onClick={() => { play({ type: 'checkBooks', id: r.id }); onDone(); }}>Check the books</button>;
      case 'raise': return <button onClick={() => play({ type: 'raise', id: r.id })}>Raise to {percent(nextShare(r))}</button>;
      default: return null;
    }
  };
  return (
    <div className="review">
      <h3>What's going on</h3>
      <ul>
        {findings.map(({ flag, text, fix }) => <li key={text} className={flag && 'problem'}><span>{text}</span>{button(fix)}</li>)}
      </ul>
    </div>
  );
}
