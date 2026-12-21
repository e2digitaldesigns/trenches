import { reviewRunner, type Finding } from '../../game/crew/review';
import { nextWage } from '../../game/crew/roster';
import { shortMoney } from '../../game/format';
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

  const { post } = r;
  const missing = post?.given ? post.given - post.budget : 0;
  const button = (fix: Finding['fix']) => {
    switch (fix) {
      case 'checkBooks': return <button onClick={() => { play({ type: 'checkBooks', id: r.id }); onDone(); }}>Check the books</button>;
      case 'raise': return <button onClick={() => play({ type: 'raise', id: r.id })}>Raise to {shortMoney(nextWage(r.wage))}</button>;
      case 'topUp': return post?.given && (
        <button disabled={s.cash < missing} onClick={() => play({ type: 'assign', id: r.id, place: post.place, good: post.good, budget: post.given! })}>Top up {shortMoney(missing)}</button>
      );
      default: return null;
    }
  };
  return (
    <div className="review">
      <h3>What's going on</h3>
      <ul>
        {findings.map(({ text, fix }) => <li key={text} className={fix && 'problem'}><span>{text}</span>{button(fix)}</li>)}
      </ul>
    </div>
  );
}
