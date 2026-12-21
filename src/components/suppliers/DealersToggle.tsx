import { dealerDemand } from '../../game/suppliers/sales';
import type { SupplyDeal } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  deal: SupplyDeal;
}

export function DealersToggle({ deal }: Props) {
  const { state: s, play } = useGame();
  return (
    <label className="dealers">
      <input type="checkbox" checked={deal.dealers} onChange={() => play({ type: 'toggleDealers', good: deal.good })} />
      Let other dealers buy it from my stash. They want about {Math.round(dealerDemand(s, deal))} a day, and more as your respect grows.
    </label>
  );
}
