import type { Ask } from '../../game/config/sitDowns';
import { readOn } from '../../game/sitDowns/odds';
import { offerLine } from '../../game/sitDowns/terms';
import type { Consigliere, SitDownWho } from '../../game/types';
import { useGame } from '../../state/useGame';
import { ASK_LABELS, READ_LINES } from './askLabels';

interface Props {
  who: SitDownWho;
  ask: Ask;
  adviser: Consigliere;
  onSent: () => void;
}

/** One thing to ask for, what you'd get, and what your consigliere thinks of it. */
export function AskOption({ who, ask, adviser, onSent }: Props) {
  const { state: s, play } = useGame();
  return (
    <div className="ask">
      <b>{ASK_LABELS[ask]}</b>
      <small>If it works, they'll {offerLine(s, who, ask, 'full')}.</small>
      <p>{adviser.name}: "{READ_LINES[readOn(s, adviser, who, ask)]}"</p>
      <button className="hot" onClick={() => { play({ type: 'sendConsigliere', who, ask }); onSent(); }} aria-label={`Send ${adviser.name}. ${ASK_LABELS[ask]}`}>Send them</button>
    </div>
  );
}
