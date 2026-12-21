import './Rating.css';

const MAX = 5;

interface Props {
  /** Leave out when the name is already next to it. */
  label?: string;
  value: number;
}

export function Rating({ label, value }: Props) {
  return (
    <span className="rating">
      {label}
      <span role="img" aria-label={`${value} of ${MAX}`}>
        {Array.from({ length: MAX }, (_, i) => <i key={i} className={i < value ? 'on' : undefined} />)}
      </span>
    </span>
  );
}
