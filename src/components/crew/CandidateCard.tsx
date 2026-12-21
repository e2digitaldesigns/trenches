import type { ReactNode } from 'react';
import { money } from '../../game/format';
import './CandidateCard.css';

interface Props {
  name: string;
  /** Daily wage, or a line about how they're paid. */
  wage: number | string;
  /** True when there's no room to hire anyone. */
  full: boolean;
  onHire: () => void;
  /** Their ratings. */
  children: ReactNode;
}

export function CandidateCard({ name, wage, full, onHire, children }: Props) {
  return (
    <div className="candidate">
      <span>
        <b>{name}</b>
        {children}
        <small>{typeof wage === 'number' ? `${money(wage)} a day` : wage}</small>
      </span>
      <button className="hot" disabled={full} onClick={onHire} aria-label={`Hire ${name}`}>Hire</button>
    </div>
  );
}
