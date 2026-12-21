import type { Place } from '../../game/config/places';
import { Hero } from './Hero';
import { Moon } from './Moon';
import { PLACE_ART } from './placeArt';
import { Skyline } from './Skyline';
import { LEFT, WIDE } from './street';
import { StreetLamp } from './StreetLamp';
import './StreetScene.css';
import { Tracks } from './Tracks';
import { Train } from './Train';

interface Props {
  place: Place;
  /** How full the coat is, from 0 to 1. */
  fullness: number;
}

export function StreetScene({ place, fullness }: Props) {
  const { skyTop, skyLow, skylineSeed, Landmark } = PLACE_ART[place.id];
  return (
    <svg className="street-scene" viewBox="0 30 1200 330" aria-hidden="true">
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor={skyTop} /><stop offset="1" stopColor={skyLow} /></linearGradient>
      <rect x={LEFT} width={WIDE} height="360" fill="url(#sky)" />
      <Moon />
      <g opacity=".45"><Skyline seed={77} low={60} high={190} color={skyTop} /></g>
      <Skyline seed={skylineSeed} low={40} high={130} color="#33163f" light="#ffc98a" />
      <Landmark />
      <Train key={place.id} color={place.color} />
      <Tracks />
      <rect x={LEFT} y="320" width={WIDE} height="40" fill="#2a1019" />
      <rect x={LEFT} y="320" width={WIDE} height="5" fill="#6b3a45" />
      <StreetLamp />
      <Hero x={704} y={344} fullness={fullness} scale={0.96} />
    </svg>
  );
}
