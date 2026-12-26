import { useGame } from '../../state/useGame';
import { useNotices } from '../../state/useNotices';
import { BooksDialog } from '../consigliere/BooksDialog';
import { DriverDialog } from '../crew/DriverDialog';
import { GuardDialog } from '../crew/GuardDialog';
import { HireDialog } from '../crew/HireDialog';
import { LawyerDialog } from '../crew/LawyerDialog';
import { RunnerDialog } from '../crew/RunnerDialog';
import { LotDialog } from '../office/LotDialog';
import { CrewProfileDialog } from '../turf/CrewProfileDialog';
import { HitCrewDialog } from '../turf/HitCrewDialog';
import { SitDownDialog } from '../sitDowns/SitDownDialog';
import { SupplierDialog } from '../suppliers/SupplierDialog';
import { GoodStatsDialog } from '../market/GoodStatsDialog';
import { HitterDialog } from '../town/HitterDialog';
import { BodegaDialog } from '../town/BodegaDialog';
import { GiftDialog } from '../town/GiftDialog';
import { TownDialog } from '../town/TownDialog';
import { StoryDialog } from '../wall/StoryDialog';
import { AlertsDialog } from './AlertsDialog';
import { AmountDialog } from './AmountDialog';
import { BestRunsDialog } from './BestRunsDialog';
import type { DialogRequest, OpenDialog } from './dialogRequest';
import { EncounterDialog } from './EncounterDialog';
import { EndGameDialog } from './EndGameDialog';
import { GameOverDialog } from './GameOverDialog';
import { NewGameDialog } from './NewGameDialog';
import { NoticeDialog } from './NoticeDialog';
import { SaveCodeDialog } from './SaveCodeDialog';
import { StashDialog } from './StashDialog';

interface Props {
  request: DialogRequest | null;
  onOpen: OpenDialog;
  onClose: () => void;
}

/** Picks the one window to show. News, the end of a run and encounters come before anything the player opened. */
export function ActiveDialog({ request, onOpen, onClose }: Props) {
  const { state } = useGame();
  const { notice, dismiss } = useNotices();
  const [waiting] = state.pending;

  // These work at any time, even after a run ends.
  if (request?.type === 'bestRuns') return <BestRunsDialog onClose={onClose} />;
  if (request?.type === 'saveCode') return <SaveCodeDialog onClose={onClose} />;
  if (request?.type === 'alerts') return <AlertsDialog onClose={onClose} />;
  if (notice) return <NoticeDialog notice={notice} onClose={dismiss} />;
  if (state.over) return <GameOverDialog onClose={onClose} />;
  if (waiting) return <EncounterDialog encounter={waiting} />;

  switch (request?.type) {
    case 'handOff': return <AmountDialog request={request} onClose={() => onOpen({ type: 'runner', id: request.id })} />;
    case 'story': return <StoryDialog onClose={onClose} />;
    case 'stock':
    case 'trade':
    case 'order':
    case 'money': return <AmountDialog request={request} onClose={onClose} />;
    case 'moveStash': return <AmountDialog request={request} onClose={() => onOpen({ type: 'stash' })} />;
    case 'bodegaMove': return <AmountDialog request={request} onClose={() => onOpen({ type: 'bodega' })} />;
    case 'bodega': return <BodegaDialog onOpen={onOpen} onClose={request.fromPage ? onClose : () => onOpen({ type: 'town' })} />;
    case 'goodStats': return <GoodStatsDialog good={request.good} onClose={onClose} />;
    case 'hitter': return <HitterDialog onClose={onClose} />;
    case 'stash': return <StashDialog onOpen={onOpen} onClose={onClose} />;
    case 'supplier': return <SupplierDialog good={request.good} onClose={onClose} />;
    case 'sitDown': return <SitDownDialog who={request.who} onClose={onClose} />;
    case 'books': return <BooksDialog onClose={onClose} />;
    case 'hire': return <HireDialog tab={request.tab} onClose={onClose} />;
    case 'town': return <TownDialog onOpen={onOpen} onClose={onClose} />;
    case 'gift': return <GiftDialog cause={request.cause} charity={request.charity} onClose={() => onOpen({ type: 'town' })} />;
    case 'lawyer': return <LawyerDialog id={request.id} onClose={onClose} />;
    case 'driver': return <DriverDialog id={request.id} onClose={onClose} />;
    case 'crewProfile': return <CrewProfileDialog place={request.place} onClose={onClose} />;
    case 'hitCrew': return <HitCrewDialog place={request.place} onClose={onClose} />;
    case 'guard': return <GuardDialog id={request.id} onClose={onClose} />;
    case 'runner': return <RunnerDialog id={request.id} onOpen={onOpen} onClose={onClose} />;
    case 'lot': return <LotDialog id={request.id} onClose={onClose} />;
    case 'welcome': return <NewGameDialog onClose={onClose} />;
    case 'newGame': return <NewGameDialog playing onClose={onClose} />;
    case 'endGame': return <EndGameDialog onClose={onClose} />;
    default: return null;
  }
}
