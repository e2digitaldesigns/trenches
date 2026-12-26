import { RATINGS } from '../../game/config/ratings';
import './Rating.css';

interface Props {
  label: string;
  /** From 1 to 100. */
  value: number;
}

export function Rating({ label, value }: Props) {
  return (
    <span className="rating">
      <span>{label}</span>
      <meter min={0} max={RATINGS.max} value={value} aria-label={`${label}, ${value} of ${RATINGS.max}`} />
      <b>{value}</b>
    </span>
  );
}
