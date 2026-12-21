import { SUPPLY, supplierOf } from '../../game/config/suppliers';
import { money } from '../../game/format';
import { salesSummary } from '../../game/suppliers/salesLog';
import type { GoodId } from '../../game/types';
import { useGame } from '../../state/useGame';
import './SalesSummary.css';

interface Props {
  good: GoodId;
}

/** What you already sell, so you can judge how much to promise. */
export function SalesSummary({ good }: Props) {
  const { state: s } = useGame();
  const { recent, countedFrom, average, price } = salesSummary(s, good);
  const { unit } = supplierOf(good);
  return (
    <dl className="sales-summary" aria-label="What you sell">
      <div>
        <dt>{countedFrom ? `Sold since day ${countedFrom}` : `Sold in the last ${SUPPLY.month} days`}</dt>
        <dd>{recent.toLocaleString('en-US')} {unit}</dd>
      </div>
      <div>
        <dt>Your average month</dt>
        <dd>{average.toLocaleString('en-US')} {unit}</dd>
      </div>
      <div>
        <dt>Your average price</dt>
        <dd>{price === null ? 'No sales yet' : `${money(price)} each`}</dd>
      </div>
    </dl>
  );
}
