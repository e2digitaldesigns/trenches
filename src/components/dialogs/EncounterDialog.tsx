import type { Pending } from '../../game/types';
import { LawyerCaughtDialog } from '../court/LawyerCaughtDialog';
import { VerdictDialog } from '../court/VerdictDialog';
import { ArrestDialog } from '../crew/ArrestDialog';
import { TheftDialog } from '../crew/TheftDialog';
import { AuditDialog } from '../office/AuditDialog';
import { DoyleDialog } from '../office/DoyleDialog';
import { FireDialog } from '../office/FireDialog';
import { RivalOfferDialog } from '../office/RivalOfferDialog';
import { StrikeDialog } from '../office/StrikeDialog';
import { SecDialog } from '../wall/SecDialog';
import { SitDownOfferDialog } from '../sitDowns/SitDownOfferDialog';
import { DueDialog } from '../suppliers/DueDialog';
import { RuskDialog } from '../rusk/RuskDialog';
import { TurfDialog } from '../turf/TurfDialog';
import { CaughtDialog } from './CaughtDialog';
import { CopsDialog } from './CopsDialog';
import { DirtyCopDialog } from './DirtyCopDialog';
import { FoundBagDialog } from './FoundBagDialog';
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
    case 'lawyerCaught': return <LawyerCaughtDialog caught={encounter} />;
    case 'verdict': return <VerdictDialog />;
    case 'theft': return <TheftDialog theft={encounter} />;
    case 'doyle': return <DoyleDialog />;
    case 'sec': return <SecDialog visit={encounter} />;
    case 'audit': return <AuditDialog audit={encounter} />;
    case 'fire': return <FireDialog fire={encounter} />;
    case 'strike': return <StrikeDialog strike={encounter} />;
    case 'rivalOffer': return <RivalOfferDialog offer={encounter} />;
    case 'fundraiser': return <FundraiserDialog ask={encounter} />;
    case 'foundBag': return <FoundBagDialog bag={encounter} />;
    case 'sitDown': return <SitDownOfferDialog offer={encounter} />;
    case 'supplyDue': return <DueDialog due={encounter} />;
    case 'rusk': return <RuskDialog meeting={encounter} />;
    case 'turf': return <TurfDialog meeting={encounter} />;
    case 'stage': return <StageDialog news={encounter} />;
    default: return <OfferDialog offer={encounter} />;
  }
}
