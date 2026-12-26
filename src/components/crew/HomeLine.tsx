import { placeById } from '../../game/config/places';
import type { PlaceId, Talent } from '../../game/types';

interface Props {
  person: Talent;
  /** Where they're working now, if anywhere. */
  at?: PlaceId | null;
}

const nameOf = (id: PlaceId) => placeById(id).name.replace('The ', 'the ');

/** Where someone grew up, where they'd rather not go, and whether they're working in either. */
export function HomeLine({ person: { home, beef }, at }: Props) {
  return (
    <small className="home-line">
      From {nameOf(home)}.{at === home && <b> Working at home.</b>}
      {beef && <span className={at === beef ? 'risky' : undefined}> Has an old beef in {nameOf(beef)}{at === beef && ', and works there'}.</span>}
    </small>
  );
}
