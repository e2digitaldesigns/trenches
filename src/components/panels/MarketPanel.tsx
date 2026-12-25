import { useState } from 'react';
import { GOODS } from '../../game/config/goods';
import type { GoodId } from '../../game/types';
import { loadHiddenGoods, saveHiddenGoods } from '../../state/hiddenGoods';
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
  const [hidden, setHidden] = useState<GoodId[]>(loadHiddenGoods);
  const [choosing, setChoosing] = useState(false);
  const toggle = (id: GoodId) => {
    const next = hidden.includes(id) ? hidden.filter(h => h !== id) : [...hidden, id];
    setHidden(next);
    saveHiddenGoods(next);
  };
  // Something you're carrying always shows, so you can sell it.
  const shown = GOODS.filter(g => !hidden.includes(g.id) || s.bag[g.id] > 0);
  return (
    <section className="market" aria-label="Market">
      <div className="market-head">
        <h2>On the street in {here.name.replace('The ', 'the ')}</h2>
        <button className="quiet" onClick={() => setChoosing(!choosing)} aria-expanded={choosing}>{choosing ? 'Done' : `Choose drugs${hidden.length ? ` (${hidden.length} hidden)` : ''}`}</button>
      </div>
      {choosing && (
        <div className="choose-goods">
          {GOODS.map(g => <label key={g.id}><input type="checkbox" checked={!hidden.includes(g.id)} onChange={() => toggle(g.id)} />{g.name}</label>)}
          <p className="hint">Unticked drugs stay off the street list. One you're carrying still shows, so you can sell it.</p>
        </div>
      )}
      {room(s) < 1 && (
        <p className="coat-full">
          Your coat is full, so you can't buy anything. Sell or drop something{here.home && stashRoom(s) > 0 ? ', or leave it in your stash' : ''}.
        </p>
      )}
      {shown.map(good => <GoodRow key={good.id} good={good} onOpen={onOpen} />)}
      <GunRow />
      <StashRow />
      <p className="hint">The marker shows today's price between the usual low and high. Sell turns orange when you'd make a profit.</p>
    </section>
  );
}
