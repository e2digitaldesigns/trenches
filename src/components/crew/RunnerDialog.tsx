import { findRunner } from '../../game/crew/members';
import { expectedProfit } from '../../game/crew/posts';
import { daysWorked } from '../../game/crew/promotion';
import { money } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { Dialog } from '../dialogs/Dialog';
import { AssignForm } from './AssignForm';
import { ReportChart } from './ReportChart';
import { RunnerActions } from './RunnerActions';
import './RunnerDialog.css';
import { RunnerReview } from './RunnerReview';

interface Props {
  id: number;
  onClose: () => void;
}

export function RunnerDialog({ id, onClose }: Props) {
  const { state: s } = useGame();
  const r = findRunner(s, id);
  if (!r) return null;
  const days = daysWorked(s, r);
  const isBoss = r.id === s.lieutenant;
  return (
    <Dialog onClose={onClose}>
      <h2>{r.name}{isBoss && ', your lieutenant'}</h2>
      <div className="runner-facts"><Rating label="Skill" value={r.skill} /><Rating label="Heat" value={r.heat} /></div>
      <p>{money(r.wage)} a day. {days ? `With you for ${days} day${days > 1 ? 's' : ''}.` : 'Started today.'}</p>
      {isBoss && <p>Runs the street for a cut of what the crew brings in.{r.reports.length > 0 && ` Last time they took ${money(r.reports[0])}.`}</p>}
      {r.post && <ReportChart reports={r.reports} expected={expectedProfit(s, r, r.post)} />}
      <RunnerReview runner={r} onDone={onClose} />
      {!isBoss && <AssignForm key={r.post?.budget ?? 'idle'} runner={r} />}
      <RunnerActions runner={r} onDone={onClose} />
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
