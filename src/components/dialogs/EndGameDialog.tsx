import { money } from '../../game/format';
import { carried, estateValue, isEndless, productCost, stashed, worth } from '../../game/selectors';
import { stocksValue } from '../../game/wall/stocks';
import { useGame } from '../../state/useGame';
import { Dialog } from './Dialog';

interface Props {
  onClose: () => void;
}

export function EndGameDialog({ onClose }: Props) {
  const { state: s, play } = useGame();
  const product = productCost(s);
  const unsold = carried(s) + stashed(s) > 0;
  return (
    <Dialog onClose={onClose}>
      <h2>End the game?</h2>
      <p>You'd finish on day {s.day} with {money(worth(s))}{isEndless(s) && product > 0 && `, counting ${money(product)} of product at what it cost you`}{estateValue(s) + stocksValue(s) > 0 && `, and what your ${[estateValue(s) > 0 && 'buildings', stocksValue(s) > 0 && 'stocks'].filter(Boolean).join(' and ')} would sell for`}.{!isEndless(s) && unsold && " Product you haven't sold counts for nothing, so sell it first."}</p>
      <div className="dialog-buttons">
        <button onClick={onClose}>Keep playing</button>
        <button className="hot" onClick={() => { play({ type: 'finish' }); onClose(); }}>End game</button>
      </div>
    </Dialog>
  );
}
