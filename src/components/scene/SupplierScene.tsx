import type { ReactNode } from 'react';
import type { GoodId } from '../../game/types';
import { EncounterStage } from './EncounterStage';
import { Goon } from './Goon';
import { Airstrip } from './suppliers/Airstrip';
import { Cabin } from './suppliers/Cabin';
import { Desert } from './suppliers/Desert';
import { Docks } from './suppliers/Docks';
import { Farm } from './suppliers/Farm';
import { PillFactory } from './suppliers/PillFactory';

/** Everyone meets you on their own ground. */
const PLACES: Record<GoodId, { sky: string; ground: ReactNode }> = {
  coke: { sky: '#a8405a', ground: <Airstrip /> },
  heroin: { sky: '#173743', ground: <Docks /> },
  acid: { sky: '#22303a', ground: <Cabin /> },
  weed: { sky: '#5b4a86', ground: <Farm /> },
  speed: { sky: '#c4573c', ground: <Desert /> },
  ludes: { sky: '#2f5f7a', ground: <PillFactory /> },
};

interface Props {
  good: GoodId;
}

export function SupplierScene({ good }: Props) {
  const { sky, ground } = PLACES[good];
  return <EncounterStage background={sky} heroX={62} lights={ground}><Goon x={396} look={1} /><Goon x={338} look={0} /></EncounterStage>;
}
