import { CREW } from '../../game/config/crew';
import { runners } from '../../game/crew/members';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { CandidateCard } from './CandidateCard';

interface Props {
  onClose: () => void;
}

export function HireDialog({ onClose }: Props) {
  const { state: s } = useGame();
  return (
    <Dialog onClose={onClose}>
      <h2>Looking for work</h2>
      <p>You have {runners(s).length} of {s.crewRoom} runners. New faces come by every {CREW.newFacesEvery} days.</p>
      {s.candidates.map(c => <CandidateCard key={c.id} candidate={c} />)}
      {!s.candidates.length && <p>Nobody is looking right now.</p>}
      <p className="hint">Skill is how much they bring in. Heat is how often they get arrested. Nobody will tell you who's honest.</p>
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
