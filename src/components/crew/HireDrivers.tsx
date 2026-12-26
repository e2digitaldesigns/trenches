import { DRIVERS } from '../../game/config/drivers';
import { useGame } from '../../state/useGame';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';
import { HomeLine } from './HomeLine';
import { PersonRatings } from './PersonRatings';

export function HireDrivers() {
  const { state: s, play } = useGame();
  return (
    <HireTab
      have={`You have ${s.drivers.length} of ${DRIVERS.max} drivers.`}
      empty={!s.driverCandidates.length}
      hint="Runners only carry 10 at a time, so drivers go back and forth all day. Every trip can run into the cops or somebody after the car. Better drivers keep more runners going and get robbed less. A clean day makes them better, and they do best in the borough they're from."
    >
      {s.driverCandidates.map(d => (
        <CandidateCard key={d.id} name={d.name} wage={d.wage} full={s.drivers.length >= DRIVERS.max} onHire={() => play({ type: 'hireDriver', id: d.id })}>
          <PersonRatings role="driver" ability={d.skill} person={d} />
          <HomeLine person={d} />
        </CandidateCard>
      ))}
    </HireTab>
  );
}
