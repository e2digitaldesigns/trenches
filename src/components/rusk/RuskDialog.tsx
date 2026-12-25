import { SCENES } from '../../game/config/rusk';
import { rivalAt } from '../../game/config/turf';
import { money } from '../../game/format';
import { canChoose, choiceCost } from '../../game/rusk/answer';
import { ruskHold, ruskMood } from '../../game/rusk/rusk';
import type { RuskMeeting } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { DirtyCopScene } from '../scene/DirtyCopScene';

interface Props {
  meeting: RuskMeeting;
}

/** One quick meeting with Rusk: a line from him and a few ways to answer. */
export function RuskDialog({ meeting }: Props) {
  const { state: s, play } = useGame();
  const { title, line, choices } = SCENES[meeting.scene];
  const rival = meeting.place ? rivalAt(meeting.place) : undefined;
  const fill = (text: string) => text.replace('{boss}', rival?.boss ?? 'one of the other crews').replace('{crew}', rival?.crew ?? 'a rival crew');
  return (
    <Dialog>
      <DirtyCopScene />
      <h2>{title}</h2>
      <p>{fill(line)}</p>
      <div className="choices">
        {choices.map((c, i) => {
          const cost = choiceCost(s, meeting, c.id);
          return (
            <button key={c.id} className={i === 0 ? 'hot' : undefined} disabled={!canChoose(s, meeting, c.id)} onClick={() => play({ type: 'rusk', choice: c.id })}>
              {fill(c.label)}{cost > 0 && `, ${money(cost)}`}
            </button>
          );
        })}
      </div>
      {meeting.scene !== 'intro' && <p className="hint">Right now: {ruskHold(s).toLowerCase()}, and he's {ruskMood(s).toLowerCase()}. Keep him happy and he protects you. Collect enough on him and he works for you.</p>}
      {meeting.scene === 'intro' && <p className="hint">On his payroll he keeps the cops off your people and warns you about rival crews. He'll want more over time, and an angry Rusk can hurt you without you ever knowing it was him.</p>}
    </Dialog>
  );
}
