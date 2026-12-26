import { LEGAL } from '../../game/config/legal';
import { RATING_INFO } from '../../game/config/ratings';
import { lawyerOdds } from '../../game/crew/lawyer';
import { points } from '../../game/crew/ratings';
import { money } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Rating } from '../common/Rating';
import { Dialog } from '../dialogs/Dialog';

interface Props {
  onClose: () => void;
}

export function LawyerDialog({ onClose }: Props) {
  const { state: { lawyer }, play } = useGame();
  if (!lawyer) return null;
  return (
    <Dialog onClose={onClose}>
      <h2>{lawyer.name}, your lawyer</h2>
      <div className="runner-facts"><Rating label="Skill" value={lawyer.skill} info={RATING_INFO.lawyer.ability!} /></div>
      <p>{money(lawyer.wage)} a day. Gets a runner off about {Math.round(lawyerOdds(lawyer) * 100)}% of the time, and gets back whatever the cops took, minus a {Math.round(points(lawyer.skill) * LEGAL.cutPerSkill * 100)}% cut.</p>
      <div className="dialog-buttons">
        <button onClick={() => { play({ type: 'fireLawyer' }); onClose(); }}>Let them go</button>
        <button className="hot" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}
