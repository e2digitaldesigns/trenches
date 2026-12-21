import { money } from '../../game/format';
import { isEndless, rank, worth } from '../../game/selectors';
import type { GameState } from '../../game/types';
import { useGame } from '../../state/useGame';
import { BestRunsList } from './BestRunsList';
import { Dialog } from './Dialog';
import { GameLengths } from './GameLengths';
import './GameOverDialog.css';

function headline(s: GameState): string {
  if (s.over === 'shot') return `You didn't make it past day ${s.day}`;
  return isEndless(s) ? `You cashed out on day ${s.day}` : `${s.days} days are up`;
}

interface Props {
  onClose: () => void;
}

export function GameOverDialog({ onClose }: Props) {
  const { state: s } = useGame();
  const score = money(worth(s));
  return (
    <Dialog>
      <h2>{headline(s)}</h2>
      <p className={score.length > 11 ? 'final-score long' : 'final-score'}>{score}</p>
      <p>{s.over === 'shot' ? 'Your net worth when it ended.' : `Rank: ${rank(s)}. ${isEndless(s) ? 'Everything you own' : 'Cash and bank'}, minus what you owe.`}</p>
      <BestRunsList days={s.days} />
      <p><b>Play again</b></p>
      <GameLengths onPicked={onClose} />
    </Dialog>
  );
}
