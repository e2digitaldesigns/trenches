import { SHARK_SHORT } from '../../game/config/people';
import { money } from '../../game/format';
import { goonQuote } from '../../game/goons';
import type { GoonEncounter } from '../../game/types';
import { useGame } from '../../state/useGame';
import { HealthBar } from '../common/HealthBar';
import { GoonsScene } from '../scene/GoonsScene';
import { Dialog } from './Dialog';

interface Props {
  encounter: GoonEncounter;
}

export function GoonsDialog({ encounter }: Props) {
  const { state: s, play } = useGame();
  const { count, note } = encounter;
  const { due, take, beating, blocked } = goonQuote(s, encounter);
  const payNote = {
    '': `Paying takes ${money(take)} off your debt.`,
    fired: "You shot at them, so they don't want to talk.",
    broke: `They want ${money(due)} and you have ${money(s.cash)}.`,
    spared: "You don't have enough on you to be worth taking.",
  }[blocked];

  return (
    <Dialog>
      <GoonsScene count={count} />
      <h2>{SHARK_SHORT} sent {count === 1 ? 'a goon' : `${count} goons`}</h2>
      <p>{note || `You owe ${money(s.debt)}, and ${SHARK_SHORT} is done waiting.`}</p>
      <HealthBar health={s.health} />
      <div className="choices">
        <button className={blocked ? undefined : 'hot'} disabled={!!blocked} onClick={() => play({ type: 'goons', choice: 'pay' })}>{blocked ? 'Pay' : `Pay ${money(take)}`}</button>
        <button className={blocked ? 'hot' : undefined} onClick={() => play({ type: 'goons', choice: 'run' })}>Run</button>
        <button className="full" disabled={!s.guns} onClick={() => play({ type: 'goons', choice: 'shoot' })}>{s.guns ? 'Shoot' : 'No gun'}</button>
      </div>
      <p className="hint">
        {payNote} If you run and they catch you, you lose up to {beating} health{take > 0 && ` and they take ${money(take)} anyway`}.
        {s.guns > 0 && ` Shooting makes ${SHARK_SHORT} send them more often until you pay him off.`}
      </p>
    </Dialog>
  );
}
