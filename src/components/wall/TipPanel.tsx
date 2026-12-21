import { companyById, PAPER } from '../../game/config/wall';
import { useGame } from '../../state/useGame';
import './TipPanel.css';

/** Something you know and nobody else does. */
export function TipPanel() {
  const { state: s, play } = useGame();
  const { tip, paper } = s.wall;
  if (!tip) return null;
  const days = tip.breaks - s.day;
  return (
    <section className="tip-panel" aria-label="A tip">
      <h2>What you know</h2>
      <p>{tip.text} {companyById(tip.stock).name} will go {tip.change > 0 ? 'up' : 'down'} when it gets out, in {days} {days === 1 ? 'day' : 'days'}.</p>
      {paper && (
        <div className="button-row">
          <button className="hot" disabled={s.day < paper.nextStory} onClick={() => play({ type: 'printTip' })}>Print it first</button>
        </div>
      )}
      <p className="hint">{paper ? `It's true, so printing it makes people trust ${PAPER.name} more. ` : ''}The SEC notices when you trade on something nobody else knows.</p>
    </section>
  );
}
