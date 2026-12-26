import { RATING_INFO } from '../../game/config/ratings';
import { scoutRead } from '../../game/crew/talent';
import type { Lawyer } from '../../game/types';
import { InfoRow } from '../common/InfoRow';
import { Rating } from '../common/Rating';
import { TieLine } from './TieLine';

interface Props {
  lawyer: Lawyer;
}

export function LawyerRatings({ lawyer }: Props) {
  const info = RATING_INFO.lawyer;
  return (
    <>
      <Rating label="Skill" value={lawyer.skill} info={info.ability!} />
      <Rating label="Connections" value={lawyer.connections} info={info.connections!} />
      <Rating label="Ethics" value={lawyer.ethics} info={info.ethics!} />
      <InfoRow label="Potential" info={info.potential!}><span>{scoutRead(lawyer.skill, lawyer)}</span></InfoRow>
      <TieLine knows={lawyer.knows} />
    </>
  );
}
