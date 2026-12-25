import type { Cause } from '../../game/config/causes';
import { money } from '../../game/format';
import { causeAgain, causeAsk } from '../../game/town/causes';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';

interface Props {
  cause: Cause;
  onOpen: OpenDialog;
}

/** A cause in this borough that would welcome your money. */
export function CauseRow({ cause, onOpen }: Props) {
  const { state: s } = useGame();
  const again = causeAgain(s, cause.key);
  const waiting = s.day < again;
  return (
    <div className="spot">
      <b>{cause.name}</b>
      <small>{cause.about}</small>
      <div className="button-row">
        <button disabled={waiting} onClick={() => onOpen({ type: 'gift', cause: cause.key })}>
          {waiting ? `They'll ask again on day ${again}` : `Give, they ask ${money(causeAsk(s, cause.key))}`}
        </button>
      </div>
    </div>
  );
}
