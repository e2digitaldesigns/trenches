import { EncounterStage } from './EncounterStage';
import { Neighbor } from './Neighbor';

const chart = (
  <>
    <path d="M112 22h186v112H112z" fill="#fbeedb" />
    <path d="M112 22h186v112H112z" fill="none" stroke="#1c0c1a" strokeWidth="6" />
    <path d="M126 50h158M126 78h158M126 106h158" stroke="#d3b3a8" strokeWidth="2" />
    <path d="M128 92l22-10 18 8 20-34 18 22 20 6 20-36 20 14 14-20" fill="none" stroke="#2f62c9" strokeWidth="5" />
    <circle cx="188" cy="56" r="10" fill="none" stroke="#c8321f" strokeWidth="4" /><circle cx="246" cy="48" r="10" fill="none" stroke="#c8321f" strokeWidth="4" />
    <path d="M150 134l-12 34M260 134l12 34" stroke="#1c0c1a" strokeWidth="6" />
  </>
);

export function SecScene() {
  return (
    <EncounterStage background="#28424a" heroX={56} lights={chart}>
      <Neighbor x={370} look={{ coat: '#7a6a4a', shade: '#63563b', legs: '#2f2a20', skin: '#d79c78', hair: '#5c5560' }} />
    </EncounterStage>
  );
}
