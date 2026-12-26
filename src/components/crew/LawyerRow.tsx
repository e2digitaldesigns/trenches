import { isClean, isDirty } from '../../game/crew/lawyer';
import type { Lawyer } from '../../game/types';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './RunnerRow.css';

interface Props {
  lawyer: Lawyer;
  onOpen: OpenDialog;
}

export function LawyerRow({ lawyer, onOpen }: Props) {
  return (
    <button className="runner-row" onClick={() => onOpen({ type: 'lawyer', id: lawyer.id })}>
      <b>{lawyer.name}</b>
      <small>Skill {lawyer.skill}{isDirty(lawyer) ? ', dirty' : isClean(lawyer) ? ', clean' : ''}</small>
    </button>
  );
}
