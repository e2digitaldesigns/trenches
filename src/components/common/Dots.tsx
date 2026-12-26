import './Dots.css';

const MAX = 5;

interface Props {
  label: string;
  /** From 0 to 5. */
  value: number;
}

/** For reputation, which counts in dots. Abilities use Rating. */
export function Dots({ label, value }: Props) {
  return (
    <span className="dots">
      {label}
      <span role="img" aria-label={`${value} of ${MAX}`}>
        {Array.from({ length: MAX }, (_, i) => <i key={i} className={i < value ? 'on' : undefined} />)}
      </span>
    </span>
  );
}
