import { PUSH_ORDER, PUSHES } from '../../game/config/estate';
import { lotOutput } from '../../game/estate/estateDay';
import { shortMoney } from '../../game/format';
import type { Property } from '../../game/types';
import { useGame } from '../../state/useGame';

interface Props {
  property: Property;
}

export function PushPicker({ property: { lot, push } }: Props) {
  const { play } = useGame();
  return (
    <>
      <h3>How hard to push it</h3>
      <div className="pushes">
        {PUSH_ORDER.map(option => (
          <button key={option} aria-pressed={push === option} onClick={() => play({ type: 'setPush', lot, push: option })}>
            <b>{PUSHES[option].label}</b><small>{shortMoney(lotOutput({ lot, push: option }).volume)}, lose {PUSHES[option].fee * 100}%</small>
          </button>
        ))}
      </div>
      <p className="hint">Pushing hard cleans more, but it gets the IRS interested fast.</p>
    </>
  );
}
