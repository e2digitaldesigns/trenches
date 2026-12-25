import { BODEGAS } from '../../game/config/bodegas';
import { GOODS } from '../../game/config/goods';
import { money } from '../../game/format';
import { cutOf, pct, roomOf, trustWord } from '../../game/town/bodegaDeals';
import { bodegaAt, bodegaMax, hasDeal, held } from '../../game/town/bodegas';
import { useGame } from '../../state/useGame';
import { Dialog } from '../dialogs/Dialog';
import type { OpenDialog } from '../dialogs/dialogRequest';
import { BodegaTalk } from './BodegaTalk';
import '../dialogs/StashDialog.css';
import './BodegaDialog.css';

interface Props {
  onOpen: OpenDialog;
  onClose: () => void;
}

/** Product a bodega owner is holding for you in this borough, and the deal you have with him. */
export function BodegaDialog({ onOpen, onClose }: Props) {
  const { state: s, play } = useGame();
  const spot = BODEGAS[s.at];
  if (!spot) return null;
  const b = bodegaAt(s);
  const dealt = hasDeal(b);
  return (
    <Dialog onClose={onClose}>
      <h2>{spot.name}</h2>
      {dealt && (
        <p>
          {held(b)} of {roomOf(b)} spaces used. {b.rent ? `${money(b.rent)} a week and ` : ''}{pct(cutOf(b))} of the street value of whatever you leave. {spot.owner} is {trustWord(b).toLowerCase()}.
        </p>
      )}
      {!!b.owed && (
        <div className="owed">
          <p><b>You owe {spot.owner} {money(b.owed)}.</b> He's holding your product until you pay.</p>
          <button className="hot" disabled={s.cash + s.bank < b.owed} onClick={() => play({ type: 'bodegaDeal', action: 'payOwed' })}>Pay what you owe, {money(b.owed)}</button>
        </div>
      )}
      {b.raidOn > 0 && <p className="hint"><b>Rusk warned you: narcotics hits this place on day {b.raidOn}.</b></p>}
      {dealt && !b.owed && (
        <div className="stash-rows bodega">
          {GOODS.filter(g => s.bag[g.id] || b.stock[g.id]).map(g => (
            <div key={g.id} className="stash-row">
              <span><b>{g.name}</b><small>{s.bag[g.id]} on you, {b.stock[g.id]} in the back</small></span>
              <button disabled={!bodegaMax(s, g.id, 'in')} onClick={() => onOpen({ type: 'bodegaMove', dir: 'in', good: g.id })}>Leave</button>
              <button disabled={!bodegaMax(s, g.id, 'out')} onClick={() => onOpen({ type: 'bodegaMove', dir: 'out', good: g.id })}>Take</button>
            </div>
          ))}
        </div>
      )}
      {dealt && !b.owed && !GOODS.some(g => s.bag[g.id] || b.stock[g.id]) && <p className="hint">You have nothing on you to leave.</p>}
      {!b.owed && <BodegaTalk />}
      <p className="hint">Buy cheap here, leave it, and come back when the price is right. It's not on you if the cops stop you, but {spot.owner} might skim, and the place can get raided. Rusk, if he's on your payroll, warns you a day ahead.</p>
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
