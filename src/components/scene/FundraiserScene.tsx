import type { ReactNode } from 'react';
import type { PerkId } from '../../game/types';
import { EncounterStage } from './EncounterStage';
import { Ballfield } from './fundraisers/Ballfield';
import { BlockParty } from './fundraisers/BlockParty';
import { Fireworks } from './fundraisers/Fireworks';
import { HospitalFront } from './fundraisers/HospitalFront';
import { Playground } from './fundraisers/Playground';
import { SchoolFront } from './fundraisers/SchoolFront';
import { Neighbor } from './Neighbor';
import { Officer } from './Officer';

const SCENES: Record<PerkId, { sky: string; place: ReactNode; host: ReactNode }> = {
  freeCare: { sky: '#2f5f7a', place: <HospitalFront />, host: <Neighbor x={366} look={{ coat: '#fff6e6', shade: '#e3d3c4', legs: '#2f8f8b', skin: '#7a4a35', hair: '#1c0c1a' }} /> },
  noCops: { sky: '#33406b', place: <Ballfield />, host: <Officer x={366} lead /> },
  noRobberies: { sky: '#5b4a86', place: <SchoolFront />, host: <Neighbor x={366} look={{ coat: '#4a6b3f', shade: '#3b5732', legs: '#241019', skin: '#c98d6b', hair: '#3a241a' }} /> },
  respect: { sky: '#4a7a9a', place: <Playground />, host: <Neighbor x={366} look={{ coat: '#8f4a7a', shade: '#743a63', legs: '#3a1730', skin: '#d79c78', hair: '#d3ccc8', long: true }} /> },
  party: { sky: '#33163f', place: <BlockParty />, host: <Neighbor x={366} look={{ coat: '#ff6f4e', shade: '#d9591c', legs: '#2b3f66', skin: '#8a5a42', hair: '#15101c' }} /> },
  crewBoost: { sky: '#1a1446', place: <Fireworks />, host: <Neighbor x={366} look={{ coat: '#c8321f', shade: '#a3271a', legs: '#241019', skin: '#c98d6b', hair: '#5a2338', long: true }} /> },
};

interface Props {
  id: PerkId;
}

export function FundraiserScene({ id }: Props) {
  const { sky, place, host } = SCENES[id];
  return <EncounterStage background={sky} heroX={62} lights={place}>{host}</EncounterStage>;
}
