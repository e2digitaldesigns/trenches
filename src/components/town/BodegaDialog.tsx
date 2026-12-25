import { BODEGA, BODEGAS } from '../../game/config/bodegas';
import { GOODS } from '../../game/config/goods';
import { bodegaAt, bodegaMax, held } from '../../game/town/bodegas';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import type { OpenDialog } from '../dialogs/dialogRequest';
import '../dialogs/StashDialog.css';
import './BodegaDialog.css';

interface Props {
  onOpen: OpenDialog;
  onClose: () => void;
}

/** Product a bodega owner is holding for you in this borough. */
export function BodegaDialog({ onOpen, onClose }: Props) {
  const { state: s } = useGame();
  const spot = BODEGAS[s.at];
  if (!spot) return null;
  const b = bodegaAt(s);
  return (
    <Dialog onClose={onClose}>
      <h2>{spot.name}</h2>
      <p>{spot.owner} has room for {BODEGA.room - held(b)} more in the back. He keeps {Math.round(BODEGA.fee * 100)}% of the street value of whatever you leave.</p>
      {b.raidOn > 0 && <p className="hint"><b>Rusk warned you: narcotics hits this place on day {b.raidOn}.</b></p>}
      <div className="stash-rows bodega">
        {GOODS.filter(g => s.bag[g.id] || b.stock[g.id]).map(g => (
          <div key={g.id} className="stash-row">
            <span><b>{g.name}</b><small>{s.bag[g.id]} on you, {b.stock[g.id]} in the back</small></span>
            <button disabled={!bodegaMax(s, g.id, 'in')} onClick={() => onOpen({ type: 'bodegaMove', dir: 'in', good: g.id })}>Leave</button>
            <button disabled={!bodegaMax(s, g.id, 'out')} onClick={() => onOpen({ type: 'bodegaMove', dir: 'out', good: g.id })}>Take</button>
          </div>
        ))}
      </div>
      {!GOODS.some(g => s.bag[g.id] || b.stock[g.id]) && <p className="hint">You have nothing on you to leave.</p>}
      <p className="hint">Buy cheap here, leave it, and come back when the price is right. It's not on you if the cops stop you, but {spot.owner} might skim, and the place can get raided. Rusk, if he's on your payroll, warns you a day ahead.</p>
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
