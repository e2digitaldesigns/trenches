import { SIT_DOWN } from '../../game/config/sitDowns';
import { asksOf } from '../../game/sitDowns/asks';
import { nameOf } from '../../game/sitDowns/people';
import type { SitDownWho } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { AskOption } from './AskOption';
import './SitDownDialog.css';
import { SitDownScene } from './SitDownScene';

interface Props {
  who: SitDownWho;
  onClose: () => void;
}

/** Pick what your consigliere should ask for. */
export function SitDownDialog({ who, onClose }: Props) {
  const { state: s } = useGame();
  const { consigliere } = s;
  if (!consigliere) return null;
  const asks = asksOf(s, who);
  return (
    <Dialog onClose={onClose}>
      <SitDownScene who={who} />
      <h2>Sit down with {nameOf(who)}</h2>
      <p>{consigliere.name} will be gone for {SIT_DOWN.away} days, with no advice and no help with the IRS. After that they stay home for {SIT_DOWN.rest} days before you can send them again.</p>
      <div className="asks">
        {asks.map(ask => <AskOption key={ask} who={who} ask={ask} adviser={consigliere} onSent={onClose} />)}
      </div>
      <p className="hint">
        {asks.includes('peace') && "Nobody hits you while they talk. If there's a deal, you pay in cash when your consigliere gets back. "}
        They always come home safe. If the answer is no, {nameOf(who)} won't sit down again for {SIT_DOWN.refused} days.
      </p>
      <div className="dialog-buttons"><button onClick={onClose}>Not now</button></div>
    </Dialog>
  );
}
