import { BODEGAS } from '../../game/config/bodegas';
import { goodById } from '../../game/config/goods';
import { placeById } from '../../game/config/places';
import { money } from '../../game/format';
import { priceTrend, TREND_DAYS } from '../../game/priceTrend';
import { yourBodegas } from '../../game/town/bodegas';
import type { GoodId } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { SalesSummary } from '../suppliers/SalesSummary';
import { PriceChart } from './PriceChart';
import './GoodStatsDialog.css';

interface Props {
  good: GoodId;
  onClose: () => void;
}

/** Everything about one drug: where yours is, where the price has been, and where it's cheap. */
export function GoodStatsDialog({ good, onClose }: Props) {
  const { state: s } = useGame();
  const g = goodById(good);
  const { seen, low, high, average, places } = priceTrend(s, good);
  const today = s.prices[good];
  const cheapest = places.filter(p => p.last).sort((a, b) => a.last!.price - b.last!.price)[0];
  const held: [string, number][] = [
    ['In your coat', s.bag[good]],
    ['In your stash, the Bronx', s.stash[good]],
    ['With your runners', s.crew.reduce((n, r) => n + (r.post?.good === good ? r.post.stock : 0), 0)],
    ...yourBodegas(s).map(([place, b]): [string, number] => [`${BODEGAS[place]!.owner}, ${placeById(place).name}`, b.stock[good]]),
  ];
  return (
    <Dialog onClose={onClose}>
      <h2>{g.name}</h2>
      <p>{today ? `${money(today)} here today.` : 'Nobody has any here today.'} It usually goes for {money(g.min)} to {money(g.max)}.</p>
      <h3>Where yours is</h3>
      <dl className="good-held">
        {held.map(([where, n]) => <div key={where}><dt>{where}</dt><dd>{n.toLocaleString('en-US')}</dd></div>)}
      </dl>
      <h3>The last {TREND_DAYS} days</h3>
      {seen.length > 1 ? <PriceChart seen={seen} min={g.min} max={g.max} /> : <p className="hint">You haven't seen enough prices yet. Every place you go, the price gets written down.</p>}
      {low !== null && <p className="trend-line">Lowest {money(low)}, highest {money(high!)}, average {money(average!)}.</p>}
      <h3>By borough</h3>
      <table className="good-stats">
        <thead><tr><th>Borough</th><th>Last seen</th><th>Low</th><th>High</th></tr></thead>
        <tbody>
          {places.map(p => (
            <tr key={p.place} className={cheapest?.place === p.place ? 'cheapest' : undefined}>
              <td>{placeById(p.place).name}</td>
              <td>{p.last ? `${money(p.last.price)}, day ${p.last.day}` : 'Not lately'}</td>
              <td>{p.low !== null ? money(p.low) : ''}</td>
              <td>{p.high !== null ? money(p.high) : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {cheapest && <p className="hint">Cheapest last time you looked: {placeById(cheapest.place).name}. Prices move every day, so it may not be now.</p>}
      <h3>Your sales</h3>
      <SalesSummary good={good} />
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
