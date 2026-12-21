import { GOODS } from '../../game/config/goods';
import { marketPrice, priceLevel, whyPrice } from '../../game/supplyDemand';
import { money } from '../../game/format';
import { useGame } from '../../state/useGame';
import { PriceReason } from '../panels/PriceReason';
import './MarketNewsPanel.css';

/** What the city is paying, for bosses who don't go out to see for themselves. */
export function MarketNewsPanel() {
  const { state: s } = useGame();
  const news = GOODS.flatMap(({ id, name }) => {
    const reason = whyPrice(s, id);
    return reason ? [{ id, name, reason, change: Math.round((priceLevel(s, id) - 1) * 100) }] : [];
  });
  return (
    <section className="market-news" aria-label="The market">
      <h2>The market</h2>
      {news.length
        ? <ul>{news.map(({ id, name, reason, change }) => (
          <li key={id}>
            <div><b>{name}</b><span>{money(marketPrice(s, id))}, {change < 0 ? 'down' : 'up'} {Math.abs(change)}%</span></div>
            <PriceReason reason={reason} />
          </li>
        ))}</ul>
        : <p className="hint">Nothing unusual. Your crew is getting normal prices.</p>}
    </section>
  );
}
