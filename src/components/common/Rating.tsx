import { InfoRow } from './InfoRow';
import { RatingBar } from './RatingBar';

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
      <RatingBar value={value} />
    </InfoRow>
  );
}
