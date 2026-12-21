import { EncounterStage } from './EncounterStage';
import { Goon } from './Goon';

const lights = <path d="M440 0L170 190H440z" fill="#8fe0c8" opacity=".22" />;

interface Props {
  count: number;
}

export function GoonsScene({ count }: Props) {
  return (
    <EncounterStage background="#12363f" heroX={78} lights={lights}>
      {Array.from({ length: count }, (_, i) => <Goon key={i} x={392 - i * 66} look={i} />)}
    </EncounterStage>
  );
}
