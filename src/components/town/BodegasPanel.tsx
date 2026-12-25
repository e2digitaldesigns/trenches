import { BODEGAS } from '../../game/config/bodegas';
import { placeById } from '../../game/config/places';
import { money } from '../../game/format';
import { roomOf, trustWord } from '../../game/town/bodegaDeals';
import { held, yourBodegas } from '../../game/town/bodegas';
import { useGame } from '../../state/useGame';
import type { OpenDialog } from '../dialogs/dialogRequest';
import './BodegasPanel.css';

interface Props {
  onOpen: OpenDialog;
}

/** Every bodega you have a deal with, so you don't have to go looking. */
export function BodegasPanel({ onOpen }: Props) {
  const { state: s, play } = useGame();
  const yours = yourBodegas(s);
  if (!yours.length) return null;
  return (
    <section aria-label="Your bodegas">
      <h2>Your bodegas</h2>
      <div className="bodega-list">
        {yours.map(([place, b]) => {
          const spot = BODEGAS[place]!;
          return (
            <div key={place} className="bodega-line">
              <span>
                <b>{spot.owner}, {placeById(place).name}</b>
                <small>{held(b)} of {roomOf(b)} used{b.rent ? `, ${money(b.rent)} a week` : ''}. {trustWord(b)}.{b.owed ? ` You owe ${money(b.owed)}.` : ''}</small>
              </span>
              {!!b.owed && <button className="hot" disabled={s.cash + s.bank < b.owed} onClick={() => play({ type: 'bodegaDeal', action: 'payOwed', place })}>Pay {money(b.owed)}</button>}
              {place === s.at && <button onClick={() => onOpen({ type: 'bodega', fromPage: true })}>Open</button>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
