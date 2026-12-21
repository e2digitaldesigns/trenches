import { CREW } from '../../game/config/crew';
import { Tabs, type Tab } from '../common/Tabs';
import { Dialog } from '../dialogs/Dialog';
import './HireDialog.css';
import { HireConsigliere } from './HireConsigliere';
import { HireDrivers } from './HireDrivers';
import { HireLawyer } from './HireLawyer';
import { HireMuscle } from './HireMuscle';
import { HireRunners } from './HireRunners';

const TABS: readonly Tab[] = [
  { name: 'Runners', content: <HireRunners /> },
  { name: 'Drivers', content: <HireDrivers /> },
  { name: 'Muscle', content: <HireMuscle /> },
  { name: 'Lawyer', content: <HireLawyer /> },
  { name: 'Consigliere', content: <HireConsigliere /> },
];

interface Props {
  onClose: () => void;
}

export function HireDialog({ onClose }: Props) {
  return (
    <Dialog onClose={onClose}>
      <h2>Looking for work</h2>
      <p>New faces come by every {CREW.newFacesEvery} days.</p>
      <div className="hire"><Tabs label="Who to hire" tabs={TABS} /></div>
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
