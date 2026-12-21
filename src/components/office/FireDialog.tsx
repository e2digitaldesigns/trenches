import { lotById } from '../../game/config/estate';
import { FIRE } from '../../game/config/trouble';
import { repairCost } from '../../game/estate/fires';
import { ownedLot } from '../../game/estate/properties';
import { money, shortMoney } from '../../game/format';
import { resaleValue } from '../../game/selectors';
import type { Fire } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { LotScene } from '../scene/LotScene';

interface Props {
  fire: Fire;
}

export function FireDialog({ fire: { lot, cause } }: Props) {
  const { state: s, play } = useGame();
  const building = lotById(lot);
  const property = ownedLot(s, lot);
  if (!building || !property) return null;
  const cost = repairCost(s, property);
  return (
    <Dialog>
      <LotScene type={building.type} burning />
      <h2>{building.name} burned</h2>
      <p>{cause} Everybody got out. You have {money(s.bank)} clean.</p>
      <div className="choices">
        <button className="hot" disabled={s.bank < cost} onClick={() => play({ type: 'fireDamage', choice: 'repair' })}>Fix it for {shortMoney(cost)}</button>
        <button onClick={() => play({ type: 'fireDamage', choice: 'sell' })}>Sell what's left, {shortMoney(resaleValue(property))}</button>
        <button className="full" onClick={() => play({ type: 'fireDamage', choice: 'later' })}>Deal with it later</button>
      </div>
      <p className="hint">Repairs take {FIRE.daysClosed} days. Until it's fixed, it makes nothing, cleans nothing, and doesn't count toward running the neighborhood.</p>
    </Dialog>
  );
}
