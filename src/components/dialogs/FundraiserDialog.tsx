import { fundraiserById } from '../../game/config/fundraisers';
import { money, shortMoney } from '../../game/format';
import type { FundraiserAsk } from '../../game/types';
import { useGame } from '../../state/useGame';
import { FundraiserScene } from '../scene/FundraiserScene';
import { Dialog } from './Dialog';

interface Props {
  ask: FundraiserAsk;
}

export function FundraiserDialog({ ask: { id, price } }: Props) {
  const { state: s, play } = useGame();
  const { title, ask, days, promise, now } = fundraiserById(id);
  return (
    <Dialog>
      <FundraiserScene id={id} />
      <h2>{title}</h2>
      <p>{ask}</p>
      <p><b>{now && `${now} `}For the next {days} days, {promise}.</b></p>
      <p>You have {money(s.cash)}.</p>
      <div className="dialog-buttons">
        <button onClick={() => play({ type: 'fundraiser', yes: false })}>Not today</button>
        <button className="hot" disabled={s.cash < price} onClick={() => play({ type: 'fundraiser', yes: true })}>Donate {shortMoney(price)}</button>
      </div>
    </Dialog>
  );
}
