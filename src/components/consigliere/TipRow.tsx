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
  const possible = applyMove(state, take) !== null;
  // Advice about today's prices is old news once you've already bought or sold.
  if (!possible && (move?.type === 'buy' || move?.type === 'sell' || move?.type === 'buyStock')) return null;
  return (
    <li>
      <span>{text}</span>
      {move && <button disabled={!possible} onClick={() => play(take)}>{tipLabel(state, move)}</button>}
    </li>
  );
}
