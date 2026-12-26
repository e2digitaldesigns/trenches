import { cutShare } from '../../game/consigliere/hire';
import { percent } from '../../game/format';
import { RATING_INFO } from '../../game/config/ratings';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { CompareConsiglieres } from '../consigliere/CompareConsiglieres';
import { CandidateCard } from './CandidateCard';
import { HireTab } from './HireTab';
import { TieLine } from './TieLine';

export function HireConsigliere() {
  const { state: { consigliere, consigliereCandidate: candidate }, play } = useGame();
  const hire = () => play({ type: 'hireConsigliere' });
  return (
    <HireTab
      have={consigliere ? `${consigliere.name} works for you now. Hiring a new one replaces them.` : "You don't have a consigliere."}
      empty={!candidate}
      hint="Your top adviser. They keep your books and tell you what to do with your money. The more skill they have, the more advice you get and the more often it's right, but the bigger their cut."
    >
      {candidate && consigliere && <CompareConsiglieres current={consigliere} candidate={candidate} onHire={hire} />}
      {candidate && !consigliere && (
        <CandidateCard name={candidate.name} wage={`${percent(cutShare(candidate))} of what you bring in`} full={false} onHire={hire}>
          <Rating label="Skill" value={candidate.skill} info={RATING_INFO.consigliere.ability!} />
          <Rating label="Connections" value={candidate.connections} info={RATING_INFO.consigliere.connections!} />
          <TieLine knows={candidate.knows} />
        </CandidateCard>
      )}
    </HireTab>
  );
}
