import { GOODS } from '../../game/config/goods';
import { room } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import { Dialog } from './Dialog';
import './StashDialog.css';

interface Props {
  onClose: () => void;
}

export function StashDialog({ onClose }: Props) {
  const { state: s, play } = useGame();
  return (
    <Dialog onClose={onClose}>
      <h2>Your stash</h2>
      <p>Safe from cops and muggers. Room in your coat: {room(s)}.</p>
      {GOODS.map(({ id, name }) => (
        <div key={id} className="stash-row">
          <span><b>{name}</b><br />{s.bag[id]} on you, {s.stash[id]} stashed</span>
          <button aria-label={`Leave all ${name}`} disabled={!s.bag[id]} onClick={() => play({ type: 'stash', good: id, dir: 'in', qty: s.bag[id] })}>Leave</button>
          <button aria-label={`Take ${name}`} disabled={!s.stash[id] || room(s) < 1} onClick={() => play({ type: 'stash', good: id, dir: 'out', qty: s.stash[id] })}>Take</button>
        </div>
      ))}
      <div className="dialog-buttons"><button onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
