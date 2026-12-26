import { aTie } from '../../game/config/connections';
import { rivalAt } from '../../game/config/turf';
import type { Tie } from '../../game/types';

interface Props {
  knows?: Tie | null;
}

/** Who somebody knows in a rival crew. That can go either way for you. */
export function TieLine({ knows }: Props) {
  return knows ? <small className="home-line">Has {aTie(knows.how)}, {knows.name}, in {rivalAt(knows.place)!.crew}.</small> : null;
}
