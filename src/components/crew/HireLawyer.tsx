import { RATING_INFO } from '../../game/config/ratings';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';

export function HireLawyer() {
  const { state: { lawyer, lawyerCandidate: candidate }, play } = useGame();
  return (
    <HireTab
      have={lawyer ? `${lawyer.name} works for you now. Hiring a new one replaces them.` : "You don't have a lawyer."}
      empty={!candidate}
      hint="When a runner gets arrested, a lawyer can get them off and get your product back, for a cut of up to 10%."
    >
      {candidate && (
        <CandidateCard name={candidate.name} wage={candidate.wage} full={false} onHire={() => play({ type: 'hireLawyer' })}>
          <Rating label="Skill" value={candidate.skill} info={RATING_INFO.lawyer.ability!} />
        </CandidateCard>
      )}
    </HireTab>
  );
}
