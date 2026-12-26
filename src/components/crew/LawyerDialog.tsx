import { LAWYER_TYPES, LEGAL } from '../../game/config/legal';
import { caughtChance } from '../../game/court/dirty';
import { isClean, isDirty, lawyerOdds } from '../../game/crew/lawyer';
import { points } from '../../game/crew/ratings';
import { money, percent } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { LawyerRatings } from './LawyerRatings';

interface Props {
  id: number;
  onClose: () => void;
}

export function LawyerDialog({ id, onClose }: Props) {
  const { state: { lawyers }, play } = useGame();
  const lawyer = lawyers.find(l => l.id === id);
  if (!lawyer) return null;
  return (
    <Dialog onClose={onClose}>
      <h2>{lawyer.name}, {LAWYER_TYPES[lawyer.type].toLowerCase()}</h2>
      <div className="runner-facts"><LawyerRatings lawyer={lawyer} /></div>
      <p>{money(lawyer.wage)} a day. Gets a runner off about {Math.round(lawyerOdds(lawyer) * 100)}% of the time, and gets back whatever the cops took, minus a {Math.round(points(lawyer.skill) * LEGAL.cutPerSkill * 100)}% cut.</p>
      {isDirty(lawyer) && <p>Will pay off a judge if you ask. There's a {percent(caughtChance(lawyer))} chance it comes out each time.</p>}
      {isClean(lawyer) && <p>Won't touch anything shady. Judges know it, so {lawyer.name} does better in court and can't be turned against you.</p>}
      <p className="hint">Every case they win makes them better, as far as their potential goes.</p>
      <div className="dialog-buttons">
        <button onClick={() => { play({ type: 'fireLawyer', id }); onClose(); }}>Let them go</button>
        <button className="hot" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}
