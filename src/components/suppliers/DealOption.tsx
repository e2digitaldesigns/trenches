import { DEAL_NAMES, termsOf } from '../../game/config/suppliers';
import { money, shortMoney } from '../../game/format';
import { canSign } from '../../game/suppliers/deal';
import type { GoodId } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  good: GoodId;
  size: number;
  onSigned: () => void;
}

export function DealOption({ good, size, onSigned }: Props) {
  const { state: s, play } = useGame();
  const { amount, price } = termsOf(good, size);
  const current = s.supplies[good]?.deal?.size === size;
  return (
    <div className="deal">
      <div>
        <b>{DEAL_NAMES[size]}: {amount} a month</b>
        <small>{money(price)} each, {shortMoney(amount * price)} a month</small>
      </div>
      <button disabled={!canSign(s, good, size)} onClick={() => { play({ type: 'signDeal', good, size }); onSigned(); }}>{current ? 'Yours' : 'Agree'}</button>
    </div>
  );
}
