import type { Good } from '../../game/config/goods';
import { money } from '../../game/format';
import { isEndless, maxBuy, sellPrice } from '../../game/selectors';
import { whyPrice } from '../../game/supplyDemand';
import { bodegaAt, hasBodega } from '../../game/town/bodegas';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { PriceGauge } from './PriceGauge';
import { PriceReason } from './PriceReason';

interface Props {
  good: Good;
  onOpen: OpenDialog;
}

export function GoodRow({ good, onOpen }: Props) {
  const { state: s } = useGame();
  const price = s.prices[good.id];
  const reason = whyPrice(s, good.id, price);
  const have = s.bag[good.id];
  const paid = s.paid[good.id];
  const backRoom = hasBodega(s) ? bodegaAt(s).stock[good.id] : 0;
  const owned = (have ? `You have ${have}${paid ? `, paid ${money(paid)}` : ''}` : 'None in your coat') + (backRoom ? `. ${backRoom} in the bodega here` : '');
  const open = (action: 'buy' | 'sell' | 'drop') => () => onOpen({ type: 'trade', action, good: good.id });

  return (
    <div className={`market-row ${s.flags[good.id] ?? ''}`}>
      <div>{isEndless(s) ? <button className="good-name" onClick={() => onOpen({ type: 'goodStats', good: good.id })} aria-label={`${good.name}: price trend and where yours is`}><b>{good.name}</b></button> : <b>{good.name}</b>}</div>
      <div>{price ? <PriceGauge good={good} price={price} /> : <span className="muted">Nobody has any today</span>}</div>
      <div className="actions">
        <button onClick={open('buy')} disabled={!maxBuy(s, good.id)} aria-label={`Buy ${good.name}`}>Buy</button>
        {have > 0 && !price
          ? <button onClick={open('drop')} aria-label={`Drop ${good.name}`}>Drop</button>
          : <button className={have && (sellPrice(s, good.id) ?? 0) > paid ? 'hot' : undefined} onClick={open('sell')} disabled={!have || !price} aria-label={`Sell ${good.name}`}>Sell</button>}
      </div>
      <small className="owned">{owned}</small>
      {reason && <PriceReason reason={reason} />}
    </div>
  );
}
