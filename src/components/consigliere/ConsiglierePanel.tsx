import { money } from '../../game/format';
import { net } from '../../game/ledger';
import { nameOf } from '../../game/sitDowns/people';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './ConsiglierePanel.css';
import { TipRow } from './TipRow';

interface Props {
  onOpen: OpenDialog;
}

/** Today's advice, and the way into the books. */
export function ConsiglierePanel({ onOpen }: Props) {
  const { state: { consigliere, tips, books, sitDowns: { away } } } = useGame();
  if (!consigliere) return null;
  const [lastDay] = books.days;
  const total = lastDay ? net(lastDay) : 0;
  return (
    <section className="consigliere" aria-label="Your consigliere">
      <h2>{consigliere.name}, consigliere</h2>
      {lastDay && <p>You finished the last day <b className={total < 0 ? 'down' : 'up'}>{money(Math.abs(total))} {total < 0 ? 'down' : 'up'}</b>.</p>}
      {away && <p>Sitting down with {nameOf(away.who)}, and back on day {away.backOn}. No advice until then.</p>}
      {tips.length > 0
        ? <ul>{tips.map((tip, i) => <TipRow key={tip.text} tip={tip} index={i} />)}</ul>
        : !away && <p className="hint">Nothing to add today.</p>}
      <div className="button-row"><button onClick={() => onOpen({ type: 'books' })}>See the books</button></div>
    </section>
  );
}
