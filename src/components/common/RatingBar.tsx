import { RATINGS } from '../../game/config/ratings';
import './RatingBar.css';

interface Props {
  /** From 1 to 100. */
  value: number;
}

export function RatingBar({ value }: Props) {
  return (
    <span className="rating" role="img" aria-label={`${value} of ${RATINGS.max}`}>
      <span className="bar"><i style={{ width: `${value}%` }} /></span>
      <b>{value}</b>
    </span>
  );
}
