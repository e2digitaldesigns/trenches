import { useId, useState, type ReactNode } from 'react';
import './InfoRow.css';

interface Props {
  label: string;
  /** One line on what it means, behind the info button. */
  info: string;
  children: ReactNode;
}

/** A rating with a button that says what it means. */
export function InfoRow({ label, info, children }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="info-row">
      <span>{label}</span>
      {children}
      <button type="button" className="info" aria-label={`What ${label.toLowerCase()} means`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <i aria-hidden="true">i</i>
      </button>
      {open && <small id={id}>{info}</small>}
    </span>
  );
}
