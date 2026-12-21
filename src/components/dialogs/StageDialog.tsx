import type { ReactNode } from 'react';
import { STAGES } from '../../game/config/stages';
import type { StageId, StageNews } from '../../game/types';
import { useGame } from '../../state/useGame';
import { CornerScene } from '../scene/CornerScene';
import { LotScene } from '../scene/LotScene';
import { LunchScene } from '../scene/LunchScene';
import { Dialog } from './Dialog';

const SCENES: Partial<Record<StageId, ReactNode>> = { estate: <LotScene type="laundromat" />, wall: <LunchScene /> };

interface Props {
  news: StageNews;
}

export function StageDialog({ news }: Props) {
  const { play } = useGame();
  const stage = STAGES.find(({ id }) => id === news.stage)!;
  return (
    <Dialog>
      {SCENES[stage.id] ?? <CornerScene />}
      <h2>{stage.title}</h2>
      <p>{stage.news}</p>
      <div className="dialog-buttons"><button className="hot" onClick={() => play({ type: 'continue' })}>Let's go</button></div>
    </Dialog>
  );
}
