import { MUSCLE } from '../../game/config/muscle';
import { muscleRoom } from '../../game/crew/muscle';
import { useGame } from '../../state/useGame';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';
import { HomeLine } from './HomeLine';
import { PersonRatings } from './PersonRatings';

export function HireMuscle() {
  const { state: s, play } = useGame();
  const room = muscleRoom(s);
  return (
    <HireTab
      have={`You have ${s.muscle.length} of ${room} guards.`}
      empty={!s.muscleCandidates.length}
      hint={`A guard keeps robbers off one runner, one driver, or you. Each of you can have up to ${MUSCLE.perPerson}. They're also the best people to send after somebody. They keep up to 10% of any money they save or get back, and stronger ones keep more. They get stronger by stopping and catching robbers, and count for more in the borough they're from. Strong ones with no Smarts come cheap, and bring the cops.`}
    >
      {s.muscleCandidates.map(m => (
        <CandidateCard key={m.id} name={m.name} wage={m.wage} full={s.muscle.length >= room} onHire={() => play({ type: 'hireMuscle', id: m.id })}>
          <PersonRatings role="muscle" ability={m.strength} person={m} />
          <HomeLine person={m} />
        </CandidateCard>
      ))}
    </HireTab>
  );
}
