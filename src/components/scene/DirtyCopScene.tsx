import { Detective } from './Detective';
import { EncounterStage } from './EncounterStage';

const lights = <path d="M440 0L210 190H440z" fill="#e0a04a" opacity=".3" />;

export function DirtyCopScene() {
  return (
    <EncounterStage background="#3d2a18" heroX={110} lights={lights}>
      <Detective />
      <g transform="rotate(-14 214 84)">
        <rect x="196" y="74" width="34" height="18" rx="2" fill="#8fe0c8" />
        <circle cx="213" cy="83" r="5" fill="#2f7a68" />
      </g>
    </EncounterStage>
  );
}
