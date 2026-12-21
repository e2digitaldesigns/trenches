import { companyById, PAPER } from '../../game/config/wall';
import { shortMoney } from '../../game/format';
import { canPrint, paperIncome } from '../../game/wall/paper';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './PaperPanel.css';

interface Props {
  onOpen: OpenDialog;
}

export function PaperPanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  const { paper, story } = s.wall;
  if (!paper) return (
    <section aria-label="The newspaper">
      <h2>{PAPER.name}</h2>
      <p className="paper-line">A newspaper everybody reads and nobody checks. It's for sale.</p>
      <div className="button-row"><button className="hot" disabled={s.bank < PAPER.price} onClick={() => play({ type: 'buyPaper' })}>Buy it for {shortMoney(PAPER.price)}</button></div>
      <p className="hint">Own it and you decide what's news. Tear a company down, and buy it cheap before the truth comes out.</p>
    </section>
  );
  const wait = paper.nextStory - s.day;
  return (
    <section className="paper" aria-label="The newspaper">
      <h2>{PAPER.name}</h2>
      <p className="paper-line">{Math.round(paper.trust)}% of people trust it. It makes {paperIncome(paper.trust)} a day.</p>
      <progress max={100} value={paper.trust} aria-label="Trust" />
      {story && <p className="paper-line">Running: "{companyById(story.stock)[story.kind]}" It falls apart by itself on day {story.ends}.</p>}
      <div className="button-row">
        {story
          ? <button className="hot" onClick={() => play({ type: 'printCorrection' })}>Print the correction</button>
          : <button className="hot" disabled={!canPrint(s)} onClick={() => onOpen({ type: 'story' })}>{wait > 0 ? `Next story in ${wait} ${wait === 1 ? 'day' : 'days'}` : 'Run a story'}</button>}
      </div>
      <p className="hint">
        {story
          ? "A correction brings the price back today, on your schedule. You win back a little trust for owning up."
          : 'Fake stories cost trust, and nobody moves for a paper they don\'t believe. Trust comes back slowly while you print the truth.'}
      </p>
    </section>
  );
}
