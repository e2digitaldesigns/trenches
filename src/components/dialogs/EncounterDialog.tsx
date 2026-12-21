import type { Pending } from '../../game/types';
import { CopsDialog } from './CopsDialog';
import { DirtyCopDialog } from './DirtyCopDialog';
import { GoonsDialog } from './GoonsDialog';
import { OfferDialog } from './OfferDialog';

interface Props {
  encounter: Pending;
}

export function EncounterDialog({ encounter }: Props) {
  if (encounter.type === 'goons') return <GoonsDialog encounter={encounter} />;
  if (encounter.type === 'cops') return encounter.dirty ? <DirtyCopDialog encounter={encounter} /> : <CopsDialog encounter={encounter} />;
  return <OfferDialog offer={encounter} />;
}
