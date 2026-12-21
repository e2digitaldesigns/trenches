import { useState } from 'react';
import { money, shortMoney } from '../../game/format';
import type { SupplyDeal } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  deal: SupplyDeal;
  fee: number;
  onLeft: () => void;
}

/** Asks twice, because the fee is huge. */
export function LeaveDeal({ deal, fee, onLeft }: Props) {
  const { state: s, play } = useGame();
  const [sure, setSure] = useState(false);
  const broke = s.cash < fee;
  return (
    <div className="leave-deal">
      {sure
        ? <button className="hot wide" onClick={() => { play({ type: 'buyOut', good: deal.good }); onLeft(); }}>Yes, pay {money(fee)} and leave</button>
        : <button className="wide" disabled={broke} onClick={() => setSure(true)}>Leave the deal, {shortMoney(fee)}{broke && ' in cash'}</button>}
    </div>
  );
}
