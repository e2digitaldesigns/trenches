import { DRIVERS } from '../../game/config/drivers';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';

export function HireDrivers() {
  const { state: s, play } = useGame();
  return (
    <HireTab
      have={`You have ${s.drivers.length} of ${DRIVERS.max} drivers.`}
      empty={!s.driverCandidates.length}
      hint="Drivers bring product from your stash to your runners. Better ones reach more runners a day and get robbed less."
    >
      {s.driverCandidates.map(d => (
        <CandidateCard key={d.id} name={d.name} wage={d.wage} full={s.drivers.length >= DRIVERS.max} onHire={() => play({ type: 'hireDriver', id: d.id })}>
          <Rating label="Skill" value={d.skill} />
        </CandidateCard>
      ))}
    </HireTab>
  );
}
