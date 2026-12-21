import { GOODS } from '../../game/config/goods';
import { place, room, stashRoom } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { GoodRow } from './GoodRow';
import { GunRow } from './GunRow';
import './MarketPanel.css';
import { StashRow } from './StashRow';

interface Props {
  onOpen: OpenDialog;
}

export function MarketPanel({ onOpen }: Props) {
  const { state: s } = useGame();
  const here = place(s);
  return (
    <section className="market" aria-label="Market">
      <h2>On the street in {here.name.replace('The ', 'the ')}</h2>
      {room(s) < 1 && (
        <p className="coat-full">
          Your coat is full, so you can't buy anything. Sell or drop something{here.home && stashRoom(s) > 0 ? ', or leave it in your stash' : ''}.
        </p>
      )}
      {GOODS.map(good => <GoodRow key={good.id} good={good} onOpen={onOpen} />)}
      <GunRow />
      <StashRow />
      <p className="hint">The marker shows today's price between the usual low and high. Sell turns orange when you'd make a profit.</p>
    </section>
  );
}
