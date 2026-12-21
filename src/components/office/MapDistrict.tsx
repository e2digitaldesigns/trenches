import { LOTS } from '../../game/config/estate';
import { placeById } from '../../game/config/places';
import { controls } from '../../game/estate/control';
import { ownedLot } from '../../game/estate/properties';
import type { PlaceId } from '../../game/types';
import { useGame } from '../../state/useGame';
import { DISTRICTS } from './mapLayout';

interface Props {
  id: PlaceId;
}

/** Fills in with your color as you buy more of it. */
export function MapDistrict({ id }: Props) {
  const { state: s } = useGame();
  const lots = LOTS.filter(lot => lot.place === id);
  const owned = lots.filter(lot => ownedLot(s, lot.id)).length;
  const { path, label } = DISTRICTS[id];
  return (
    <g>
      <path d={path} fill="#43303f" />
      <path d={path} fill="var(--hot)" opacity={(owned / lots.length) * 0.6} />
      <text x={label.x} y={label.y}>{placeById(id).name}{controls(s, id) && ', yours'}</text>
    </g>
  );
}
