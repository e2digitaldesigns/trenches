import { RULES } from '../../game/config/rules';
import { useGame } from '../../state/useGame';

export function GunRow() {
  const { state: { guns }, play } = useGame();
  if (!guns) return null;
  return (
    <div className="market-row">
      <div><b>{guns > 1 ? 'Guns' : 'Gun'}</b><small>You have {guns}</small></div>
      <div className="muted">Uses {guns * RULES.gunSpace} spaces</div>
      <div className="actions">
        <button onClick={() => play({ type: 'tossGun' })}>Throw {guns > 1 ? 'one' : 'it'} away</button>
      </div>
    </div>
  );
}
