import { asksOf } from '../../game/sitDowns/asks';
import { cantSend } from '../../game/sitDowns/sitDown';
import type { SitDownWho } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';

interface Props {
  who: SitDownWho;
  onOpen: OpenDialog;
}

/** Shows up once you have a consigliere and something to talk about. */
export function SendConsigliere({ who, onOpen }: Props) {
  const { state: s } = useGame();
  if (!s.consigliere || !asksOf(s, who).length) return null;
  const reason = cantSend(s, who);
  return (
    <>
      <div className="button-row"><button disabled={!!reason} onClick={() => onOpen({ type: 'sitDown', who })}>Send your consigliere</button></div>
      {reason && <small>{reason}</small>}
    </>
  );
}
