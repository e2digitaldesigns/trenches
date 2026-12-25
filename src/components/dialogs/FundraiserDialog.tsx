import { fundraiserById } from '../../game/config/fundraisers';
import { money } from '../../game/format';
import { giftDays } from '../../game/fundraisers';
import { GiftAmount } from '../town/GiftAmount';
import './AmountDialog.css';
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
      <GiftAmount asked={price} max={s.cash} verb="Donate" cancel="Not today"
        effect={n => { const { days: d, full } = giftDays(id, n, price); return d ? `${d} day${d > 1 ? 's' : ''}${now && !full ? `, but not enough for the rest` : ''}` : 'Too little to make a difference'; }}
        onCancel={() => play({ type: 'fundraiser', yes: false })}
        onGive={amount => play({ type: 'fundraiser', yes: true, amount })} />
    </Dialog>
  );
}
