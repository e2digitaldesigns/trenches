import { MODES } from '../../game/config/modes';
import { money } from '../../game/format';
import type { GameLength } from '../../game/types';
import { bestRuns, type BestRun } from '../../state/bestRuns';
import './BestRunsList.css';

function ending({ shot, day }: BestRun, days: GameLength): string {
  if (shot) return `, shot on day ${day}`;
  return days === 0 ? `, cashed out on day ${day}` : '';
}

interface Props {
  days: GameLength;
}

export function BestRunsList({ days }: Props) {
  const runs = bestRuns(days);
  if (!runs.length) return <p>No {MODES[days].short} runs finished on this device yet.</p>;
  return (
    <ol className="best-runs">
      {runs.map((run, i) => (
        <li key={i}><span>{i + 1}</span><span>{run.rank}{ending(run, days)}</span><strong>{money(run.score)}</strong></li>
      ))}
    </ol>
  );
}
