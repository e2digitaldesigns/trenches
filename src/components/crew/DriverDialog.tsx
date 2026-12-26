import { findDriver, stops } from '../../game/crew/drivers';
import { guardsOf } from '../../game/crew/muscle';
import { listNames, money } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import { CoverPicker } from './CoverPicker';
import { HomeLine } from './HomeLine';
import { PersonRatings } from './PersonRatings';

interface Props {
  id: number;
  onClose: () => void;
}

export function DriverDialog({ id, onClose }: Props) {
  const { state: s, play } = useGame();
  const driver = findDriver(s, id);
  if (!driver) return null;
  const guards = guardsOf(s, id).map(g => g.name);
  const n = stops(driver);
  return (
    <Dialog onClose={onClose}>
      <h2>{driver.name}, driver</h2>
      <div className="runner-facts"><PersonRatings role="driver" ability={driver.skill} person={driver} /><HomeLine person={driver} at={driver.covers} /></div>
      <p>{money(driver.wage)} a day. Goes back and forth from your stash all day, and can keep {n} runner{n > 1 && 's'} going.</p>
      <CoverPicker driver={driver} />
      <p>{guards.length ? `${listNames(guards)} ${guards.length > 1 ? 'ride' : 'rides'} along to keep robbers away.` : 'Nobody is guarding the car. Open one of your muscle to have them ride along.'}</p>
      <div className="dialog-buttons">
        <button onClick={() => { play({ type: 'fireDriver', id }); onClose(); }}>Let them go</button>
        <button className="hot" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}
