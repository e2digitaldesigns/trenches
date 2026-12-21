import { GOODS } from '../../game/config/goods';
import { stashMax, stashSpacePrice } from '../../game/homeBase';
import { isEndless, room, stashed } from '../../game/selectors';
import { RULES } from '../../game/config/rules';
import { money } from '../../game/format';
import { useGame } from '../../state/useGame';
import { Dialog } from './Dialog';
import type { OpenDialog } from './dialogRequest';
import './StashDialog.css';

interface Props {
  onOpen: OpenDialog;
  onClose: () => void;
}

export function StashDialog({ onOpen, onClose }: Props) {
  const { state: s, play } = useGame();
  const price = stashSpacePrice(s);
  return (
    <Dialog onClose={onClose}>
      <h2>Your stash</h2>
      <p>Safe from cops and muggers. Room in your coat: {room(s)}.</p>
      {isEndless(s) && (
        <div className="stash-space">
          <span>{stashed(s)} of {s.stashSpace} stash spaces used</span>
          <button disabled={s.cash < price} onClick={() => play({ type: 'buyStashSpace' })}>Add {RULES.stashBonus}, {money(price)}</button>
        </div>
      )}
      {GOODS.map(({ id, name }) => (
        <div key={id} className="stash-row">
          <span><b>{name}</b><br />{s.bag[id]} on you, {s.stash[id]} stashed</span>
          <button aria-label={`Leave ${name}`} disabled={!stashMax(s, id, 'in')} onClick={() => onOpen({ type: 'moveStash', good: id, dir: 'in' })}>Leave</button>
          <button aria-label={`Take ${name}`} disabled={!stashMax(s, id, 'out')} onClick={() => onOpen({ type: 'moveStash', good: id, dir: 'out' })}>Take</button>
        </div>
      ))}
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
