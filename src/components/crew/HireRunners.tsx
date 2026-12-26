import { hasRoom, runners } from '../../game/crew/members';
import { percent } from '../../game/format';
import { useGame } from '../../state/useGame';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';
import { HomeLine } from './HomeLine';
import { PersonRatings } from './PersonRatings';

export function HireRunners() {
  const { state: s, play } = useGame();
  return (
    <HireTab
      have={`You have ${runners(s).length} of ${s.crewRoom} runners.`}
      empty={!s.candidates.length}
      hint="Runners sell your product and keep a percentage. They get better with every good day, and do best in the borough they're from. Tap the i beside a rating to see what it means. Nobody will tell you who's honest."
    >
      {s.candidates.map(c => (
        <CandidateCard key={c.id} name={c.name} wage={`${percent(c.share)} of what they sell`} full={!hasRoom(s)} onHire={() => play({ type: 'hire', id: c.id })}>
          <PersonRatings role="runner" ability={c.skill} person={c} />
          <HomeLine person={c} />
        </CandidateCard>
      ))}
    </HireTab>
  );
}
