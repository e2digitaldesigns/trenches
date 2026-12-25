import { hasRoom, runners } from '../../game/crew/members';
import { percent } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';

export function HireRunners() {
  const { state: s, play } = useGame();
  return (
    <HireTab
      have={`You have ${runners(s).length} of ${s.crewRoom} runners.`}
      empty={!s.candidates.length}
      hint="Runners sell your product and keep a percentage. Skill is how much they sell. Arrest risk is how often the cops pick them up. Nobody will tell you who's honest."
    >
      {s.candidates.map(c => (
        <CandidateCard key={c.id} name={c.name} wage={`${percent(c.share)} of what they sell`} full={!hasRoom(s)} onHire={() => play({ type: 'hire', id: c.id })}>
          <Rating label="Skill" value={c.skill} />
          <Rating label="Arrest risk" value={c.heat} />
        </CandidateCard>
      ))}
    </HireTab>
  );
}
