import { placeById } from '../../game/config/places';
import { stops } from '../../game/crew/drivers';
import { guardsOf } from '../../game/crew/muscle';
import { listNames } from '../../game/format';
import type { Driver } from '../../game/types';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './RunnerRow.css';

interface Props {
  driver: Driver;
  onOpen: OpenDialog;
}

export function DriverRow({ driver, onOpen }: Props) {
  const { state: s } = useGame();
  const guards = guardsOf(s, driver.id).map(g => g.name);
  const n = stops(driver);
  return (
    <button className="runner-row" onClick={() => onOpen({ type: 'driver', id: driver.id })}>
      <b>{driver.name}</b>
      <small>Keeps {n} runner{n > 1 && 's'} going{driver.covers && `, ${placeById(driver.covers).name} first`}{guards.length > 0 && `, with ${listNames(guards)}`}</small>
    </button>
  );
}
