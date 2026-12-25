import type { Lawyer } from '../../game/types';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './RunnerRow.css';

interface Props {
  lawyer: Lawyer;
  onOpen: OpenDialog;
}

export function LawyerRow({ lawyer, onOpen }: Props) {
  return (
    <button className="runner-row" onClick={() => onOpen({ type: 'lawyer' })}>
      <b>{lawyer.name}</b>
      <small>Lawyer, skill {lawyer.skill}</small>
    </button>
  );
}
