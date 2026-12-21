import { LOT_KINDS, lotById } from '../../game/config/estate';
import { placeById } from '../../game/config/places';
import { isRivals, ownedLot } from '../../game/estate/properties';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { LotScene } from '../scene/LotScene';
import './LotDialog.css';
import { OpenLot } from './OpenLot';
import { OwnedLot } from './OwnedLot';
import { RivalLot } from './RivalLot';

interface Props {
  id: string;
  onClose: () => void;
}

export function LotDialog({ id, onClose }: Props) {
  const { state: s } = useGame();
  const lot = lotById(id);
  if (!lot) return null;
  const owned = ownedLot(s, id);
  const kind = LOT_KINDS[lot.type];
  return (
    <Dialog onClose={onClose}>
      <LotScene type={lot.type} burning={owned?.burned} />
      <h2>{lot.name}</h2>
      <p>{kind.name} in {placeById(lot.place).name.replace('The ', 'the ')}. {kind.blurb}</p>
      {owned ? <OwnedLot property={owned} onClose={onClose} /> : isRivals(s, id) ? <RivalLot lot={lot} onClose={onClose} /> : <OpenLot lot={lot} onClose={onClose} />}
    </Dialog>
  );
}
