import { hasRoom, lieutenant, runners } from '../../game/crew/members';
import { muscleRoom } from '../../game/crew/muscle';
import { roomPrice } from '../../game/crew/roster';
import { payroll } from '../../game/crew/workDay';
import { shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { DriverRow } from './DriverRow';
import { GuardRow } from './GuardRow';
import { LawyerRow } from './LawyerRow';
import { RunnerRow } from './RunnerRow';

interface Props {
  onOpen: OpenDialog;
}

/** Appears once the crew stage opens. */
export function CrewPanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  if (s.stage === 'street') return null;
  const price = roomPrice(s);
  const boss = lieutenant(s);
  const team = boss ? [boss, ...runners(s)] : s.crew;
  return (
    <section aria-label="Your crew">
      <h2>Your crew</h2>
      {team.map(r => <RunnerRow key={r.id} runner={r} onOpen={onOpen} />)}
      {s.drivers.map(d => <DriverRow key={d.id} driver={d} onOpen={onOpen} />)}
      {s.muscle.map(m => <GuardRow key={m.id} guard={m} onOpen={onOpen} />)}
      {s.lawyer && <LawyerRow lawyer={s.lawyer} onOpen={onOpen} />}
      <div className="button-row">
        <button className={hasRoom(s) ? 'hot' : undefined} onClick={() => onOpen({ type: 'hire' })}>Hire</button>
        {price !== null && <button disabled={s.cash < price} onClick={() => play({ type: 'buyRoom' })}>Room for one more, {shortMoney(price)}</button>}
      </div>
      <p className="hint">
        {s.crew.length
          ? `${runners(s).length} of ${s.crewRoom} runners, ${s.muscle.length} of ${muscleRoom(s)} guards. Runners keep a percentage of what they sell. Everyone else costs you ${shortMoney(payroll(s))} a day.`
          : 'Runners sell your product every day for a percentage. Hire one, give them a corner, and get a driver to bring them product from your stash.'}
      </p>
    </section>
  );
}
