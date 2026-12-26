import { whoKnows } from '../../game/crew/connections';
import { canFindRunner } from '../../game/turf/informants';
import type { PlaceId, Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import './AskSources.css';
import { GuardPicker } from './GuardPicker';
import { InformantCard } from './InformantCard';
import { TieCard } from './TieCard';

interface Props {
  place: PlaceId;
  turf: Turf;
}

/** Getting to somebody inside the crew: finding them, and then what you do about them. */
export function TheirRunner({ place, turf }: Props) {
  const { state: s, play } = useGame();
  const { looking, informant, runnerAgain } = turf;
  const guard = looking && s.muscle.find(m => m.id === looking.guard);
  const ties = whoKnows(s, place);
  const free = canFindRunner(s, turf);
  return (
    <>
      <h3>Talk to one of their runners</h3>
      {ties.length > 0 && <div className="sources">{ties.map(person => <TieCard key={person.id} place={place} person={person} free={free} />)}</div>}
      {informant && <InformantCard place={place} turf={turf} informant={informant} />}
      {looking && <p>{guard ? `${guard.name} is out finding somebody. You should have a name by day ${looking.due}.` : "Whoever you sent doesn't work for you anymore."}</p>}
      {!looking && !informant && (free
        ? (
          <>
            <p>{ties.length ? 'Or send' : 'Send'} a guard to get one of them alone. Then you can pay them, protect them or rough them up. The guard is gone for a day, and can't protect anyone until then.</p>
            <GuardPicker label="Who goes?" button="Send them" onPick={id => play({ type: 'findRunner', place, guard: id })} />
          </>
        )
        : <p>Their runners are being careful. You can find another one on day {runnerAgain}.</p>)}
    </>
  );
}
