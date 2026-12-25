import { hasRoom, runners } from '../../game/crew/members';
import { muscleRoom } from '../../game/crew/muscle';
import { roomPrice } from '../../game/crew/roster';
import { payroll } from '../../game/crew/workDay';
import { shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { useState } from 'react';
import { CrewTabs } from './CrewTabs';
import './CrewPanel.css';

interface Props {
  onOpen: OpenDialog;
}

/** Appears once the crew stage opens. */
export function CrewPanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  // Hire opens on whichever kind of person you're looking at.
  const [tab, setTab] = useState(0);
  if (s.stage === 'street') return null;
  const price = roomPrice(s);
  return (
    <section aria-label="Your crew">
      <h2>Your crew</h2>
      {(s.crew.length > 0 || s.drivers.length > 0 || s.muscle.length > 0 || s.lawyer) && <CrewTabs onOpen={onOpen} tab={tab} onTab={setTab} />}
      <div className="crew-buttons">
        <button className={hasRoom(s) ? 'hot' : undefined} onClick={() => onOpen({ type: 'hire', tab })}>Hire</button>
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
