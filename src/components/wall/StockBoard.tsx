import { INDUSTRIES, SEC } from '../../game/config/wall';
import { isFrozen } from '../../game/wall/trading';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './StockBoard.css';
import { StockRow } from './StockRow';

interface Props {
  onOpen: OpenDialog;
}

export function StockBoard({ onOpen }: Props) {
  const { state: s } = useGame();
  return (
    <section className="market stocks" aria-label="The exchange">
      <h2>The exchange</h2>
      {isFrozen(s) && <p className="coat-full">{SEC.agent} froze your account. You can trade again on day {s.wall.frozenUntil + 1}.</p>}
      {INDUSTRIES.map(({ name, pair }) => (
        <div key={name} className="rivals">
          <h3>{name}</h3>
          {pair.map(id => <StockRow key={id} id={id} onOpen={onOpen} />)}
        </div>
      ))}
      <p className="hint">Stocks take clean money. Each pair are rivals, so bad news for one is good news for the other. Big orders move the price against you, and it settles over a few days.</p>
    </section>
  );
}
