import { goodById } from '../../game/config/goods';
import { supplierOf } from '../../game/config/suppliers';
import { percent, shortMoney } from '../../game/format';
import { orderMax, quota, unitPrice } from '../../game/suppliers/deal';
import type { Supply } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { SendConsigliere } from '../sitDowns/SendConsigliere';
import './SupplierRow.css';

interface Props {
  supply: Supply;
  onOpen: OpenDialog;
}

export function SupplierRow({ supply, onOpen }: Props) {
  const { state: s, play } = useGame();
  const { good, deal, war, awayUntil } = supply;
  const { contact, name, unit } = supplierOf(good);
  const drug = goodById(good).name.toLowerCase();
  const meet = () => onOpen({ type: 'supplier', good });

  if (war) return (
    <div className="supplier war">
      <b>{name}</b>
      <small>At war with you. They could come for you, your runners or your stash any day.</small>
      <div className="button-row"><button className="hot" disabled={s.cash < war.fee} onClick={() => play({ type: 'buyOut', good })}>Make peace, {shortMoney(war.fee)}</button></div>
      <SendConsigliere who={good} onOpen={onOpen} />
    </div>
  );

  if (!deal) return (
    <div className="supplier">
      <b>{contact}</b>
      <small>{s.day < awayUntil ? `Will take your call again on day ${awayUntil}` : `Has ${drug} for you, straight from the source`}</small>
      <div className="button-row"><button disabled={s.day < awayUntil} onClick={meet}>Meet</button></div>
      <SendConsigliere who={good} onOpen={onOpen} />
    </div>
  );

  const need = quota(deal);
  const days = Math.max(0, deal.endsOn - s.day);
  return (
    <div className="supplier">
      <b>{contact}</b>
      <small>{deal.bought} of {need} {unit} this month, {days} {days === 1 ? 'day' : 'days'} left{deal.discount && `, ${percent(deal.discount.off)} off through day ${deal.discount.until}`}</small>
      <progress max={need} value={Math.min(need, deal.bought)} aria-label={`${drug} bought this month`} />
      <div className="button-row">
        <button className={deal.bought < need ? 'hot' : undefined} disabled={!orderMax(s, deal)} onClick={() => onOpen({ type: 'order', good })}>Order, {shortMoney(unitPrice(deal))} each</button>
        <button onClick={meet}>The deal</button>
      </div>
      <SendConsigliere who={good} onOpen={onOpen} />
    </div>
  );
}
