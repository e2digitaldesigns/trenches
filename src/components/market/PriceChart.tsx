import { placeById } from '../../game/config/places';
import { money } from '../../game/format';
import type { PriceSeen } from '../../game/types';
import './PriceChart.css';

interface Props {
  seen: PriceSeen[];
  /** The usual range, drawn as a band. */
  min: number;
  max: number;
}

const W = 520, H = 160, PAD = 6;

/** Prices you've seen, one dot a day. Hover a dot for the borough. */
export function PriceChart({ seen, min, max }: Props) {
  const top = Math.max(max, ...seen.map(p => p.price));
  const bottom = Math.min(min, ...seen.map(p => p.price));
  const first = seen[0].day, last = seen[seen.length - 1].day;
  const x = (day: number) => PAD + (last === first ? 0.5 : (day - first) / (last - first)) * (W - PAD * 2);
  const y = (price: number) => H - PAD - ((price - bottom) / (top - bottom || 1)) * (H - PAD * 2);
  const line = seen.map(p => `${x(p.day)},${y(p.price)}`).join(' ');
  return (
    <figure className="price-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Price from day ${first} to day ${last}`}>
        <rect className="usual" x={0} width={W} y={y(max)} height={Math.max(1, y(min) - y(max))} />
        <polyline points={line} />
        {seen.map(p => <circle key={p.day} cx={x(p.day)} cy={y(p.price)} r={3.5}><title>Day {p.day}, {placeById(p.at).name}: {money(p.price)}</title></circle>)}
      </svg>
      <figcaption><span>Day {first}</span><span>The shaded band is the usual price</span><span>Day {last}</span></figcaption>
    </figure>
  );
}
