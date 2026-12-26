import type { Lawyer } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  /** Their odds this time. */
  odds: (lawyer: Lawyer) => number;
  /** They only get one try at some things. */
  tried?: boolean;
  disabled?: boolean;
  hot?: boolean;
  /** Said before the name, instead of "Send". */
  verb?: string;
  onSend: (id: number) => void;
}

/** One button for each lawyer you could send, best first. */
export function SendLawyer({ odds, tried = false, disabled = false, hot = false, verb = 'Send', onSend }: Props) {
  const { state: { lawyers } } = useGame();
  if (!lawyers.length || tried) return <button className="full" disabled>{tried ? 'Lawyer already tried' : 'No lawyer to send'}</button>;
  return [...lawyers].sort((a, b) => odds(b) - odds(a)).map((l, i) => (
    <button key={l.id} className={hot && i === 0 ? 'full hot' : 'full'} disabled={disabled} onClick={() => onSend(l.id)}>{verb} {l.name}, {Math.round(odds(l) * 100)}%</button>
  ));
}
