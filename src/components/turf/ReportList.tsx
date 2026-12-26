import { reportInUse } from '../../game/turf/reports';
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
  const { reports = [], trusted } = turf;
  if (!reports.length) return null;
  const inUse = reportInUse(s, turf);
  return (
    <>
      <h3>What you've heard</h3>
      <div className="reports">
        {reports.map(report => <ReportRow key={report.id} place={place} turf={turf} report={report} inUse={report === inUse} />)}
      </div>
      {trusted !== undefined && inUse?.id === trusted
        ? <button className="reports-newest" onClick={() => play({ type: 'trustReport', place, id: null })}>Go back to using the newest</button>
        : <p className="hint">The game uses the newest one until you pick. Compare them: if one doesn't match the others, somebody's wrong.</p>}
    </>
  );
}
