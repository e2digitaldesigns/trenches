import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './EventLog.css';

const SHOWN = 40;

interface Props {
  onOpen: OpenDialog;
  /** Inside a tab, with no heading or box of its own. */
  bare?: boolean;
}

export function EventLog({ onOpen, bare = false }: Props) {
  const { log } = useGame().state;
  const body = (
    <>
      <ol tabIndex={0} aria-live="polite">
        {log.slice(0, SHOWN).map((entry, i) => (
          <li key={log.length - i} className={entry.tone || undefined}><span>Day {entry.day}</span>{entry.text}</li>
        ))}
      </ol>
      <div className="button-row">
        <button onClick={() => onOpen({ type: 'alerts' })}>Alerts</button>
        <button onClick={() => onOpen({ type: 'saveCode' })}>Save code</button>
      </div>
    </>
  );
  if (bare) return <div className="log">{body}</div>;
  return (
    <section className="log" aria-label="What happened">
      <h2>Word on the street</h2>
      {body}
    </section>
  );
}
