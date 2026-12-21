import type { CSSProperties } from 'react';
import type { Good } from '../../game/config/goods';
import { money } from '../../game/format';

interface Props {
  good: Good;
  price: number;
}

/** Shows where today's price sits between the usual low and high. */
export function PriceGauge({ good, price }: Props) {
  const at = Math.max(1, Math.min(99, ((price - good.min) / (good.max - good.min)) * 100));
  const range = `Usually ${money(good.min)} to ${money(good.max)}`;
  return (
    <>
      <div className="price">{money(price)}</div>
      <div className="gauge" style={{ '--at': `${at}%` } as CSSProperties} role="img" aria-label={range} title={range} />
    </>
  );
}
