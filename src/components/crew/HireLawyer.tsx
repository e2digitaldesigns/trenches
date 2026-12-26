import { LAWYER_TYPES, LEGAL } from '../../game/config/legal';
import { useGame } from '../../state/useGame';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';
import { LawyerRatings } from './LawyerRatings';

export function HireLawyer() {
  const { state: { lawyers, lawyerCandidate: candidate }, play } = useGame();
  return (
    <HireTab
      have={`You have ${lawyers.length} of ${LEGAL.max} lawyers.`}
      empty={!candidate}
      hint={`A lawyer gets your runners off and your product back, for a cut of up to 10%, and helps with audits and anything the city has on you. With Ethics of ${LEGAL.dirtyUpTo} or less they can pay off a judge, but it might come out. At ${LEGAL.cleanFrom} or more, judges trust them.`}
    >
      {candidate && (
        <CandidateCard name={candidate.name} wage={candidate.wage} full={lawyers.length >= LEGAL.max} onHire={() => play({ type: 'hireLawyer' })}>
          <LawyerRatings lawyer={candidate} />
          <small>{LAWYER_TYPES[candidate.type]}</small>
        </CandidateCard>
      )}
    </HireTab>
  );
}
