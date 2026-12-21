import { EncounterStage } from './EncounterStage';
import { Kid } from './Kid';

const lights = <path d="M330 0L250 168h170z" fill="#ffe2ad" opacity=".22" />;

export function CornerScene() {
  return <EncounterStage background="#33163f" heroX={130} lights={lights}><Kid x={320} /></EncounterStage>;
}
