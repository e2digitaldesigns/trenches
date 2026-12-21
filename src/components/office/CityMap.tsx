import { LOTS } from '../../game/config/estate';
import { CONTROL, RIVAL } from '../../game/config/trouble';
import { PLACES } from '../../game/config/places';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './CityMap.css';
import { LotMarker } from './LotMarker';
import { MapDistrict } from './MapDistrict';
import { DISTRICTS } from './mapLayout';

interface Props {
  onOpen: OpenDialog;
}

export function CityMap({ onOpen }: Props) {
  const { properties } = useGame().state;
  return (
    <section className="city-map" aria-label="Your city">
      <h2>Your city</h2>
      <div className="map">
        <svg viewBox="0 0 600 640" aria-hidden="true">
          <rect width="600" height="640" fill="#173743" />
          <path d="M0 470q60-14 120 0t120 0M20 520q50-12 100 0t100 0M430 180q40-10 80 0t80 0M450 220q35-9 70 0t70 0" fill="none" stroke="#28505e" strokeWidth="3" />
          {PLACES.map(p => <MapDistrict key={p.id} id={p.id} />)}
        </svg>
        {PLACES.flatMap(p => LOTS.filter(lot => lot.place === p.id).map((lot, i) => <LotMarker key={lot.id} lot={lot} {...DISTRICTS[p.id].lots[i]} onOpen={onOpen} />))}
      </div>
      <p className="hint">You own {properties.length} of {LOTS.length} buildings. Yours are light, {RIVAL.short}'s are teal, and an outline means you can afford it. Own {CONTROL.needs} in a neighborhood to run it: rent goes up {Math.round((CONTROL.rent - 1) * 100)}%, your crew gets robbed and arrested less there, and so do you.</p>
    </section>
  );
}
