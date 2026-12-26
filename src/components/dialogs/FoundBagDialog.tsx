import { goodById } from '../../game/config/goods';
import { money } from '../../game/format';
import { bagFits } from '../../game/foundBag';
import type { FoundBag } from '../../game/types';
import { useGame } from '../../state/useGame';
import { FoundBagScene } from '../scene/FoundBagScene';
import { Dialog } from './Dialog';

interface Props {
  bag: FoundBag;
}

export function FoundBagDialog({ bag }: Props) {
  const { state, play } = useGame();
  const { name, min, max } = goodById(bag.good);
  const fits = bagFits(state, bag);
  return (
    <Dialog>
      <FoundBagScene />
      <h2>You found {bag.count} {name.toLowerCase()}</h2>
      <p>Somebody ditched a bag on the train. It usually goes for {money(min)} to {money(max)} each.</p>
      <p>{fits < bag.count ? `You only have room for ${fits}. ` : ''}Take it and it's in your coat, and carrying product gets you more attention from the cops.</p>
      <div className="dialog-buttons">
        <button onClick={() => play({ type: 'foundBag', take: false })}>Leave it</button>
        <button className="hot" disabled={!fits} onClick={() => play({ type: 'foundBag', take: true })}>Take it</button>
      </div>
    </Dialog>
  );
}
