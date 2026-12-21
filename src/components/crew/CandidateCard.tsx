import { money } from '../../game/format';
import { hasRoom } from '../../game/crew/members';
import type { Candidate } from '../../game/types';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import './CandidateCard.css';

interface Props {
  candidate: Candidate;
}

export function CandidateCard({ candidate }: Props) {
  const { state: s, play } = useGame();
  return (
    <div className="candidate">
      <span>
        <b>{candidate.name}</b>
        <Rating label="Skill" value={candidate.skill} />
        <Rating label="Heat" value={candidate.heat} />
        <small>{money(candidate.wage)} a day</small>
      </span>
      <button className="hot" disabled={!hasRoom(s)} onClick={() => play({ type: 'hire', id: candidate.id })} aria-label={`Hire ${candidate.name}`}>Hire</button>
    </div>
  );
}
