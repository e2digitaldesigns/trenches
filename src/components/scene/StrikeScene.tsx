import { EncounterStage } from './EncounterStage';
import { ApartmentFront } from './lots/ApartmentFront';
import { Neighbor } from './Neighbor';

export function StrikeScene() {
  return (
    <EncounterStage background="#33406b" heroX={56} lights={<ApartmentFront />}>
      <path d="M334 168V60M404 168V48" stroke="#96613f" strokeWidth="5" />
      <path d="M306 34h58v34h-58zM376 20h56v34h-56z" fill="#fbeedb" />
      <path d="M314 46h42M314 56h28M384 32h40M384 42h26" stroke="#c8321f" strokeWidth="5" />
      <Neighbor x={344} look={{ coat: '#a8483a', shade: '#8f3a30', legs: '#2b3f66', skin: '#96634a', hair: '#15101c' }} />
      <Neighbor x={410} look={{ coat: '#4a6b3f', shade: '#3b5732', legs: '#241019', skin: '#d79c78', hair: '#5a3a2a', long: true }} />
    </EncounterStage>
  );
}
