import { CREW } from '../../game/config/crew';
import { DRIVERS } from '../../game/config/drivers';
import { MUSCLE } from '../../game/config/muscle';
import { cutShare } from '../../game/consigliere/hire';
import { hasRoom, runners } from '../../game/crew/members';
import { muscleRoom } from '../../game/crew/muscle';
import { percent } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { Dialog } from '../dialogs/Dialog';
import { CandidateCard } from './CandidateCard';

interface Props {
  onClose: () => void;
}

export function HireDialog({ onClose }: Props) {
  const { state: s, play } = useGame();
  return (
    <Dialog onClose={onClose}>
      <h2>Looking for work</h2>
      <p>You have {runners(s).length} of {s.crewRoom} runners and {s.muscle.length} of {muscleRoom(s)} guards. New faces come by every {CREW.newFacesEvery} days.</p>
      <h3>Runners</h3>
      {s.candidates.map(c => (
        <CandidateCard key={c.id} name={c.name} wage={`${percent(c.share)} of what they sell`} full={!hasRoom(s)} onHire={() => play({ type: 'hire', id: c.id })}>
          <Rating label="Skill" value={c.skill} />
          <Rating label="Heat" value={c.heat} />
        </CandidateCard>
      ))}
      {!s.candidates.length && <p>Nobody is looking right now.</p>}
      <p className="hint">Runners sell your product and keep a percentage. Skill is how much they sell. Heat is how often they get arrested. Nobody will tell you who's honest.</p>
      <h3>Drivers</h3>
      {s.driverCandidates.map(d => (
        <CandidateCard key={d.id} name={d.name} wage={d.wage} full={s.drivers.length >= DRIVERS.max} onHire={() => play({ type: 'hireDriver', id: d.id })}>
          <Rating label="Skill" value={d.skill} />
        </CandidateCard>
      ))}
      {!s.driverCandidates.length && <p>Nobody is looking right now.</p>}
      <p className="hint">Drivers bring product from your stash to your runners. You have {s.drivers.length} of {DRIVERS.max}. Better ones reach more runners a day and get robbed less.</p>
      <h3>Muscle</h3>
      {s.muscleCandidates.map(m => (
        <CandidateCard key={m.id} name={m.name} wage={m.wage} full={s.muscle.length >= muscleRoom(s)} onHire={() => play({ type: 'hireMuscle', id: m.id })}>
          <Rating label="Strength" value={m.strength} />
        </CandidateCard>
      ))}
      {!s.muscleCandidates.length && <p>Nobody is looking right now.</p>}
      <p className="hint">A guard keeps robbers off one runner, one driver, or you. Each of you can have up to {MUSCLE.perPerson}. They're also the best people to send after somebody. They keep up to 10% of any money they save or get back, and stronger ones keep more.</p>
      <h3>Lawyer</h3>
      {s.lawyerCandidate
        ? (
          <CandidateCard name={s.lawyerCandidate.name} wage={s.lawyerCandidate.wage} full={false} onHire={() => play({ type: 'hireLawyer' })}>
            <Rating label="Skill" value={s.lawyerCandidate.skill} />
          </CandidateCard>
        )
        : <p>Nobody is looking right now.</p>}
      <p className="hint">When a runner gets arrested, a lawyer can get them off and get your money back, for a cut of up to 10%.{s.lawyer && ` Hiring a new one replaces ${s.lawyer.name}.`}</p>
      <h3>Consigliere</h3>
      {s.consigliereCandidate
        ? (
          <CandidateCard name={s.consigliereCandidate.name} wage={`${Math.round(cutShare(s.consigliereCandidate) * 100)}% of what you bring in`} full={false} onHire={() => play({ type: 'hireConsigliere' })}>
            <Rating label="Skill" value={s.consigliereCandidate.skill} />
          </CandidateCard>
        )
        : <p>Nobody is looking right now.</p>}
      <p className="hint">
        Your top adviser. They keep your books and tell you what to do with your money, and they're right about 85% of the time. Skill is how many suggestions you get each day.
        {s.consigliere && ` Hiring a new one replaces ${s.consigliere.name}.`}
      </p>
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
