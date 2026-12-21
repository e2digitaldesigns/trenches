import { LOT_KINDS, type Lot } from '../../game/config/estate';
import { RIVAL } from '../../game/config/trouble';
import { canBuy, isRivals, lotPrice, ownedLot } from '../../game/estate/properties';
import { shortMoney } from '../../game/format';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { BuildingIcon } from './BuildingIcon';
import './LotMarker.css';

interface Props {
  lot: Lot;
  x: number;
  y: number;
  onOpen: OpenDialog;
}

export function LotMarker({ lot, x, y, onOpen }: Props) {
  const { state: s } = useGame();
  const owned = ownedLot(s, lot.id);
  const status = owned?.burned ? 'burned' : owned ? 'yours' : isRivals(s, lot.id) ? 'rivals' : canBuy(s, lot) ? 'can-buy' : 'too-much';
  const label = `${lot.name}, ${LOT_KINDS[lot.type].name.toLowerCase()}, ${{ yours: 'yours', burned: 'yours, burned', rivals: `owned by ${RIVAL.short}` }[status as string] ?? shortMoney(lotPrice(s, lot))}`;
  return (
    <button className={`lot ${status}`} style={{ left: `${x / 6}%`, top: `${y / 6.4}%` }} aria-label={label} title={label} onClick={() => onOpen({ type: 'lot', id: lot.id })}>
      <BuildingIcon type={lot.type} />
    </button>
  );
}
