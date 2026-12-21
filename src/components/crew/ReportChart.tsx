import type { CSSProperties } from 'react';
import { money, shortMoney } from '../../game/format';
import './ReportChart.css';

interface Props {
  /** Newest first. */
  reports: number[];
  /** What an honest runner should make. */
  expected: number;
}

/** What a runner says they made each day, against what they should make. */
export function ReportChart({ reports, expected }: Props) {
  const top = Math.max(expected * 1.6, ...reports, 1);
  const goodDays = reports.filter(made => made > 0);
  const average = goodDays.reduce((sum, made) => sum + made, 0) / (goodDays.length || 1);
  return (
    <div className="reports">
      <div className="report-bars" style={{ '--expected': `${(expected / top) * 100}%` } as CSSProperties}>
        {[...reports].reverse().map((made, i) => (
          <i key={i} className={made < 0 ? 'lost' : undefined} style={{ height: `${Math.max(3, (Math.max(0, made) / top) * 100)}%` }} title={money(made)} />
        ))}
      </div>
      <p className="hint">
        The line is what they should make on a normal day, about {shortMoney(expected)}.{' '}
        {goodDays.length > 0 ? `Lately they've handed over ${shortMoney(average)} on good days.` : 'No reports yet.'}
      </p>
    </div>
  );
}
