import { findRunner } from '../../game/crew/members';
import { money } from '../../game/format';
import type { Arrest } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { ArrestScene } from '../scene/ArrestScene';

interface Props {
  arrest: Arrest;
}

export function ArrestDialog({ arrest }: Props) {
  const { state: s, play } = useGame();
  const name = findRunner(s, arrest.runner)?.name ?? 'Your runner';
  const short = s.cash < arrest.bail;
  return (
    <Dialog>
      <ArrestScene />
      <h2>{name} got arrested</h2>
      <p>Bail is {money(arrest.bail)}. You have {money(s.cash)}.</p>
      <div className="dialog-buttons">
        <button className={short ? undefined : 'hot'} disabled={short} onClick={() => play({ type: 'arrest', choice: 'bail' })}>Pay bail</button>
        <button onClick={() => play({ type: 'arrest', choice: 'leave' })}>Leave them there</button>
      </div>
      <p className="hint">Bail them out and they're back at work, and more loyal. Leave them and they're gone, and they might talk to the cops.</p>
    </Dialog>
  );
}
