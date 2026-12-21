import type { PriceReason as Reason } from '../../game/supplyDemand';
import './PriceReason.css';

interface Props {
  reason: Reason;
}

export function PriceReason({ reason: { direction, text } }: Props) {
  return <p className={`price-reason ${direction}`}><b>{direction === 'high' ? 'High' : 'Low'}.</b> {text}</p>;
}
