import './Dots.css';
import { InfoRow } from './InfoRow';

const MAX = 5;

interface Props {
  label: string;
  /** From 0 to 5. */
  value: number;
  info: string;
}

/** For reputation, which counts in dots. Abilities use Rating. */
export function Dots({ label, value, info }: Props) {
  return (
    <InfoRow label={label} info={info}>
      <span className="dots" role="img" aria-label={`${value} of ${MAX}`}>
        {Array.from({ length: MAX }, (_, i) => <i key={i} className={i < value ? 'on' : undefined} />)}
      </span>
    </InfoRow>
  );
}
