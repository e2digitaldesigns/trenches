import { placeById, PLACES } from '../../game/config/places';
import type { Driver, PlaceId } from '../../game/types';
import { useGame } from '../../state/useGame';
import './AssignForm.css';

interface Props {
  driver: Driver;
}

/** Which borough a driver looks after first. */
export function CoverPicker({ driver }: Props) {
  const { play } = useGame();
  const { covers, home } = driver;
  return (
    <div className="assign">
      <label className="wide">Looks after
        <select value={covers ?? ''} onChange={e => play({ type: 'coverPlace', id: driver.id, place: (e.target.value || null) as PlaceId | null })}>
          <option value="">Whoever is lowest</option>
          {PLACES.filter(p => p.id !== 'bronx').map(p => <option key={p.id} value={p.id}>{p.name}{p.id === home && ', home'}</option>)}
        </select>
      </label>
      <p className="hint">
        {covers ? `They stock up ${placeById(covers).name} first, then use any stops they have left on whoever is lowest.` : 'Give them a borough and they go there first.'} In {placeById(home).name} they get robbed and pulled over less.
      </p>
    </div>
  );
}
