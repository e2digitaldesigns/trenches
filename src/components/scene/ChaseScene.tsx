import { EncounterStage } from './EncounterStage';
import { Officer } from './Officer';

const lights = (
  <>
    <path d="M440 0L150 190H440z" fill="#c73a2b" opacity=".55" />
    <path d="M440 60L250 190H440z" fill="#2f62c9" opacity=".6" />
  </>
);

interface Props {
  deputies: number;
}

export function ChaseScene({ deputies }: Props) {
  return (
    <EncounterStage background="#3a1550" heroX={78} lights={lights}>
      {Array.from({ length: deputies }, (_, i) => <Officer key={i} x={400 - i * 42} />)}
      <Officer x={400 - deputies * 42} lead />
    </EncounterStage>
  );
}
