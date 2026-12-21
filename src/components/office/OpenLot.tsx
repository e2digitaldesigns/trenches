import type { Lot } from '../../game/config/estate';
import { lotOutput } from '../../game/estate/estateDay';
import { canBuy, lotPrice, takesCash } from '../../game/estate/properties';
import { money, shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import { LotNumbers } from './LotNumbers';

interface Props {
  lot: Lot;
  onClose: () => void;
}

export function OpenLot({ lot, onClose }: Props) {
  const { state: s, play } = useGame();
  return (
    <>
      <LotNumbers {...lotOutput({ lot: lot.id, push: 'normal' })} />
      <div className="dialog-buttons">
        <button className="hot" disabled={!canBuy(s, lot)} onClick={() => { play({ type: 'buyLot', lot: lot.id }); onClose(); }}>Buy for {shortMoney(lotPrice(s, lot))}</button>
        <button onClick={onClose}>Close</button>
      </div>
      <p className="hint">
        {takesCash(s, lot)
          ? `They'll take dirty cash for this one, and you have ${money(s.cash)}. After your first laundromat, everything takes clean money.`
          : `This takes clean money, and you have ${money(s.bank)}.${s.record.lotsBought ? '' : ' A laundromat is the only thing you can start with in cash.'}`}
      </p>
    </>
  );
}
