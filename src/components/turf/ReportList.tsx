import { newestReport, reportInUse } from '../../game/turf/reports';
import type { PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import './ReportList.css';
import { ReportRow } from './ReportRow';

interface Props {
  place: PlaceId;
  turf: Turf;
}

/** Everything you've heard about a crew, so you can compare and decide who to believe. */
export function ReportList({ place, turf }: Props) {
  const { state: s, play } = useGame();
  const { reports = [] } = turf;
  if (!reports.length) return null;
  const inUse = reportInUse(s, turf);
  return (
    <>
      <h3>What you've heard</h3>
      <div className="reports">
        {reports.map(report => <ReportRow key={report.id} place={place} turf={turf} report={report} inUse={report === inUse} />)}
      </div>
      <p className="hint">You keep going by the same one until you switch, it gets too old or you beat them. Compare them: if one doesn't match the others, somebody's wrong.</p>
      {inUse && inUse !== newestReport(s, turf)
        && <button className="reports-newest" onClick={() => play({ type: 'trustReport', place, id: null })}>Go by the newest</button>}
    </>
  );
}
