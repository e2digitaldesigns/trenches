import { cutShare } from '../../game/consigliere/hire';
import { percent } from '../../game/format';
import { RATING_INFO } from '../../game/config/ratings';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';

export function HireConsigliere() {
  const { state: { consigliere, consigliereCandidate: candidate }, play } = useGame();
  return (
    <HireTab
      have={consigliere ? `${consigliere.name} works for you now. Hiring a new one replaces them.` : "You don't have a consigliere."}
      empty={!candidate}
      hint="Your top adviser. They keep your books and tell you what to do with your money, and they're right about 85% of the time. Skill is how many suggestions you get each day."
    >
      {candidate && (
        <CandidateCard name={candidate.name} wage={`${percent(cutShare(candidate))} of what you bring in`} full={false} onHire={() => play({ type: 'hireConsigliere' })}>
          <Rating label="Skill" value={candidate.skill} info={RATING_INFO.consigliere.ability!} />
        </CandidateCard>
      )}
    </HireTab>
  );
}
