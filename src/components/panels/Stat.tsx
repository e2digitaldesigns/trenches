import type { CSSProperties, ReactNode } from 'react';

interface Props {
  label: string;
  value: ReactNode;
  /** Full amount, for values that were shortened. */
  title?: string;
  /** Percent full. Leave out for no bar. */
  bar?: number;
  note?: string;
  className?: string;
}

export function Stat({ label, value, title, bar, note, className }: Props) {
  return (
    <div className={className}>
      <span>{label}</span>
      <b title={title}>{value}</b>
      {bar !== undefined && <i style={{ '--fill': `${bar}%` } as CSSProperties} />}
      {note && <small>{note}</small>}
    </div>
  );
}
