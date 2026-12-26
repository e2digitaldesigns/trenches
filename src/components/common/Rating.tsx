import { RATINGS } from '../../game/config/ratings';
import { InfoRow } from './InfoRow';
import './Rating.css';

interface Props {
  label: string;
  /** From 1 to 100. */
  value: number;
  /** What it means for this job. */
  info: string;
}

export function Rating({ label, value, info }: Props) {
  return (
    <InfoRow label={label} info={info}>
      <span className="rating" role="img" aria-label={`${value} of ${RATINGS.max}`}>
        <span className="bar"><i style={{ width: `${value}%` }} /></span>
        <b>{value}</b>
      </span>
    </InfoRow>
  );
}
