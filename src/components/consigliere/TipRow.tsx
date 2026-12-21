import { applyMove } from '../../game/moves';
import type { Tip } from '../../game/types';
import { useGame } from '../../state/useGame';
import { tipLabel } from './tipLabel';

interface Props {
  tip: Tip;
  index: number;
}

export function TipRow({ tip: { text, move }, index }: Props) {
  const { state, play } = useGame();
  const take = { type: 'takeTip', index } as const;
  return (
    <li>
      <span>{text}</span>
      {move && <button disabled={!applyMove(state, take)} onClick={() => play(take)}>{tipLabel(state, move)}</button>}
    </li>
  );
}
