import { RATING_INFO, type Role } from '../../game/config/ratings';
import { scoutRead } from '../../game/crew/talent';
import type { Talent } from '../../game/types';
import { InfoRow } from '../common/InfoRow';
import { Rating } from '../common/Rating';

interface Props {
  role: Extract<Role, 'runner' | 'driver' | 'muscle'>;
  /** Skill, or strength for muscle. */
  ability: number;
  person: Talent;
}

/** What a runner, driver or guard is good at. Potential is only ever a scout's opinion. */
export function PersonRatings({ role, ability, person }: Props) {
  const info = RATING_INFO[role];
  return (
    <>
      <Rating label={role === 'muscle' ? 'Strength' : 'Skill'} value={ability} info={info.ability!} />
      <Rating label="Smarts" value={person.smarts} info={info.smarts!} />
      <Rating label="Nerve" value={person.nerve} info={info.nerve!} />
      <Rating label="Connections" value={person.connections} info={info.connections!} />
      <InfoRow label="Potential" info={info.potential!}><span>{scoutRead(ability, person)}</span></InfoRow>
    </>
  );
}
