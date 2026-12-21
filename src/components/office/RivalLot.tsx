import type { Lot } from '../../game/config/estate';
import { RIVAL } from '../../game/config/trouble';
import { strongest } from '../../game/crew/muscle';
import { lotOutput } from '../../game/estate/estateDay';
import { leanOdds, rivalAsks } from '../../game/estate/rival';
import { money, shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import { LotNumbers } from './LotNumbers';

interface Props {
  lot: Lot;
  onClose: () => void;
}

export function RivalLot({ lot, onClose }: Props) {
  const { state: s, play } = useGame();
  const price = rivalAsks(s, lot);
  const muscle = strongest(s);
  const wait = s.rival.leanAgain - s.day;
  return (
    <>
      <p>{RIVAL.name} owns this one, and he knows you want it.</p>
      <LotNumbers {...lotOutput({ lot: lot.id, push: 'normal' })} />
      <div className="choices">
        <button className="hot" disabled={s.bank < price} onClick={() => { play({ type: 'buyFromRival', lot: lot.id }); onClose(); }}>Buy it for {shortMoney(price)}</button>
        <button disabled={!muscle || wait > 0} onClick={() => { play({ type: 'leanOnRival', lot: lot.id }); onClose(); }}>
          {muscle ? `Send ${muscle.name}, ${Math.round(leanOdds(s) * 100)}%` : 'No muscle to send'}
        </button>
        <button className="full" onClick={onClose}>Close</button>
      </div>
      <p className="hint">
        You have {money(s.bank)} clean. {wait > 0 ? `${RIVAL.short} is on guard for ${wait} more ${wait === 1 ? 'day' : 'days'}, so nobody can lean on him yet.` : 'If your muscle gets through to him, the building goes back on the market at its usual price. If not, he burns one of yours. The cops might hear about it either way.'}
      </p>
    </>
  );
}
