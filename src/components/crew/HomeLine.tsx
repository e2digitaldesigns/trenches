import { placeById } from '../../game/config/places';
import type { PlaceId, Talent } from '../../game/types';

interface Props {
  person: Talent;
  /** Where they're working now, if anywhere. */
  at?: PlaceId | null;
}

/** Where someone grew up, and whether they're working there. */
export function HomeLine({ person: { home }, at }: Props) {
  const name = placeById(home).name.replace('The ', 'the ');
  return <small className="home-line">From {name}.{at === home && <b> Working at home.</b>}</small>;
}
