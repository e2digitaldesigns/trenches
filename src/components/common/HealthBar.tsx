import { maxHealth } from '../../game/selectors';
import { useGame } from '../../state/useGame';
import './HealthBar.css';

interface Props {
  health: number;
}

export function HealthBar({ health }: Props) {
  const { state: s } = useGame();
  const most = maxHealth(s);
  return (
    <>
      <p>Health {health}{most > 100 && ` of ${most}`}</p>
      <div className="health-bar"><i style={{ width: `${(health / most) * 100}%` }} /></div>
    </>
  );
}
