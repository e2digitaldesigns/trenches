import type { Pending } from '../../game/types';
import { ArrestDialog } from '../crew/ArrestDialog';
import { TheftDialog } from '../crew/TheftDialog';
import { DueDialog } from '../suppliers/DueDialog';
import { CaughtDialog } from './CaughtDialog';
import { CopsDialog } from './CopsDialog';
import { DirtyCopDialog } from './DirtyCopDialog';
import { FundraiserDialog } from './FundraiserDialog';
import { GoonsDialog } from './GoonsDialog';
import { MuggingDialog } from './MuggingDialog';
import { OfferDialog } from './OfferDialog';
import { RobberyDialog } from './RobberyDialog';
import { StageDialog } from './StageDialog';

interface Props {
  encounter: Pending;
}

export function EncounterDialog({ encounter }: Props) {
  switch (encounter.type) {
    case 'cops': return encounter.dirty ? <DirtyCopDialog encounter={encounter} /> : <CopsDialog encounter={encounter} />;
    case 'goons': return <GoonsDialog encounter={encounter} />;
    case 'mugging': return <MuggingDialog mugging={encounter} />;
    case 'robbery': return <RobberyDialog robbery={encounter} />;
    case 'caught': return <CaughtDialog caught={encounter} />;
    case 'arrest': return <ArrestDialog arrest={encounter} />;
    case 'theft': return <TheftDialog theft={encounter} />;
    case 'fundraiser': return <FundraiserDialog ask={encounter} />;
    case 'supplyDue': return <DueDialog due={encounter} />;
    case 'stage': return <StageDialog news={encounter} />;
    default: return <OfferDialog offer={encounter} />;
  }
}
