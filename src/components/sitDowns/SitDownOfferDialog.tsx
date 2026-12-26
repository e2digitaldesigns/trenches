import { SIT_DOWN } from '../../game/config/sitDowns';
import { money } from '../../game/format';
import { applyMove } from '../../game/moves';
import { nameOf } from '../../game/sitDowns/people';
import { offerLine, sitDownPrice } from '../../game/sitDowns/terms';
import type { SitDownOffer } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { SitDownScene } from './SitDownScene';

interface Props {
  offer: SitDownOffer;
}

/** Your consigliere is back, and it's up to you. */
export function SitDownOfferDialog({ offer: { who, ask, size } }: Props) {
  const { state: s, play } = useGame();
  const name = nameOf(who);
  const price = sitDownPrice(s, who, ask, size);
  const accept = { type: 'sitDown', yes: true } as const;
  return (
    <Dialog>
      <SitDownScene who={who} />
      <h2>{size === 'full' ? `${name} said yes` : `${name} will meet you halfway`}</h2>
      <p>They'll {offerLine(s, who, ask, size)}.{price > 0 && ` You have ${money(s.cash)} in cash.`}</p>
      <div className="dialog-buttons">
        <button onClick={() => play({ type: 'sitDown', yes: false })}>Turn it down</button>
        <button className="hot" disabled={!applyMove(s, accept)} onClick={() => play(accept)}>{price ? `Pay ${money(price)}` : 'Take it'}</button>
      </div>
      <p className="hint">Turn it down and {name} won't sit down again for {SIT_DOWN.refused} days.</p>
    </Dialog>
  );
}
