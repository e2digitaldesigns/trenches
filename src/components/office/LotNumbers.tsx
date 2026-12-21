import type { LotOutput } from '../../game/estate/estateDay';
import { money } from '../../game/format';

/** What a building makes and cleans. */
export function LotNumbers({ rent, volume, fee }: LotOutput) {
  return <p>Makes <b>{money(rent)}</b> a day in clean rent, and takes in up to <b>{money(volume)}</b> of dirty money a day. {Math.round((1 - fee) * 100)}% of that comes out clean.</p>;
}
