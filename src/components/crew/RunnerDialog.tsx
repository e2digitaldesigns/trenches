import { supplierOf } from '../../game/config/suppliers';
import { CREW } from '../../game/config/crew';
import { RATING_INFO } from '../../game/config/ratings';
import { findRunner } from '../../game/crew/members';
import { dailyGoal, handOffMax } from '../../game/crew/posts';
import { daysWorked } from '../../game/crew/promotion';
import { lieutenantShare } from '../../game/crew/workDay';
import { money, percent } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Dots } from '../common/Dots';
import { Dialog } from '../dialogs/Dialog';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { AssignForm } from './AssignForm';
import { HomeLine } from './HomeLine';
import { PersonRatings } from './PersonRatings';
import { ReportChart } from './ReportChart';
import { RunnerActions } from './RunnerActions';
import './RunnerDialog.css';
import { RunnerReview } from './RunnerReview';

interface Props {
  id: number;
  onOpen: OpenDialog;
  onClose: () => void;
}

export function RunnerDialog({ id, onOpen, onClose }: Props) {
  const { state: s } = useGame();
  const r = findRunner(s, id);
  if (!r) return null;
  const { post } = r;
  const days = daysWorked(s, r);
  const isBoss = r.id === s.lieutenant;
  return (
    <Dialog onClose={onClose}>
      <h2>{r.name}{isBoss && ', your lieutenant'}</h2>
      <div className="runner-facts"><PersonRatings role="runner" ability={r.skill} person={r} /><Dots label="Reputation" value={r.rep} info={RATING_INFO.runner.reputation!} /><HomeLine person={r} at={post?.place} /></div>
      <p>{isBoss ? `Runs the street for ${percent(lieutenantShare(r))} of what the crew brings in.` : `Keeps ${percent(r.share)} of what they sell.`} {days ? `With you for ${days} day${days > 1 ? 's' : ''}.` : 'Started today.'}</p>
      {isBoss && r.reports.length > 0 && <p>Last time they took {money(r.reports[0])}.</p>}
      {post && (
        <p>
          Holding <b>{post.stock} {supplierOf(post.good).unit}</b>. They never carry more than {CREW.carry}.
        </p>
      )}
      {post && handOffMax(s, r) > 0 && <div className="button-row"><button onClick={() => onOpen({ type: 'handOff', id })}>Hand over some from your coat</button></div>}
      {post && <ReportChart reports={r.reports} expected={dailyGoal(s, r, post)} />}
      <RunnerReview runner={r} onDone={onClose} />
      {!isBoss && <AssignForm key={post ? `${post.place} ${post.good}` : 'idle'} runner={r} />}
      <RunnerActions runner={r} onDone={onClose} />
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
