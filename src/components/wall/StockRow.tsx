import { companyById, PAPER } from '../../game/config/wall';
import { moneyCents, shortMoney } from '../../game/format';
import { dayChange, stockPrice } from '../../game/wall/stocks';
import { maxSell, maxShares } from '../../game/wall/trading';
import type { StockId } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { Sparkline } from './Sparkline';
import { StockNews } from './StockNews';

interface Props {
  id: StockId;
  onOpen: OpenDialog;
}

export function StockRow({ id, onOpen }: Props) {
  const { state: s } = useGame();
  const { name, ticker } = companyById(id);
  const { shares, paid, history } = s.wall.stocks[id];
  const price = stockPrice(s, id);
  const change = dayChange(s, id);
  const profit = Math.round(shares * (price - paid));
  return (
    <div className="stock-row">
      <div>
        <b>{name}</b>
        <small>{shares ? <>{shares.toLocaleString('en-US')} shares, <span className={profit < 0 ? 'down' : 'up'}>{profit < 0 ? 'down' : 'up'} {shortMoney(Math.abs(profit))}</span></> : ticker}</small>
      </div>
      <div>
        <b>{moneyCents(price)}</b>
        <small className={change < 0 ? 'down' : 'up'}>{change < 0 ? '' : '+'}{(change * 100).toFixed(1)}% today</small>
      </div>
      <Sparkline prices={[price, ...history.slice(1)]} label={`${name} over the last ${history.length} days`} />
      <div className="actions">
        <button disabled={!maxShares(s, id)} aria-label={`Buy ${name}`} onClick={() => onOpen({ type: 'stock', action: 'buy', stock: id })}>Buy</button>
        <button className={shares && profit > 0 ? 'hot' : undefined} disabled={!maxSell(s, id)} aria-label={`Sell ${name}`} onClick={() => onOpen({ type: 'stock', action: 'sell', stock: id })}>Sell</button>
      </div>
      <StockNews id={id} paper={PAPER.name} />
    </div>
  );
}
