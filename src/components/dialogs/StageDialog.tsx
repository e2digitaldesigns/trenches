import { STAGES } from '../../game/config/stages';
import type { StageNews } from '../../game/types';
import { useGame } from '../../state/useGame';
import { CornerScene } from '../scene/CornerScene';
import { LotScene } from '../scene/LotScene';
import { Dialog } from './Dialog';

interface Props {
  news: StageNews;
}

export function StageDialog({ news }: Props) {
  const { play } = useGame();
  const stage = STAGES.find(({ id }) => id === news.stage)!;
  return (
    <Dialog>
      {stage.id === 'estate' ? <LotScene type="laundromat" /> : <CornerScene />}
      <h2>{stage.title}</h2>
      <p>{stage.news}</p>
      <div className="dialog-buttons"><button className="hot" onClick={() => play({ type: 'continue' })}>Let's go</button></div>
    </Dialog>
  );
}
