import { rangeText } from '../../game/format';
import { crewRange, isKnown } from '../../game/turf/guess';
import { might } from '../../game/turf/might';
import type { Turf } from '../../game/types';
import { useGame } from '../../state/useGame';
import { unknownText } from './unknownText';
import './StrengthLine.css';

/** The bar goes at least this far, and further when somebody is stronger. */
const SCALE = 150;

interface Props {
  turf: Turf;
}

/** How strong you think a crew is, on a bar with a mark for how strong you are. No bar when you don't know enough. */
export function StrengthLine({ turf }: Props) {
  const { state: s } = useGame();
  const range = crewRange(s, turf);
  const yours = might(s);
  if (!range) return <small>{unknownText(turf)} You're {yours}.</small>;
  const [low, high] = range;
  const known = isKnown(turf);
  const most = Math.max(SCALE, high, yours);
  const at = (n: number) => `${n / most * 100}%`;
  const from = known ? 0 : low;
  return (
    <>
      <div className="strength-line" aria-hidden="true">
        <span className="strength-theirs" style={{ left: at(from), width: at(high - from) }} />
        <span className="strength-yours" style={{ left: at(yours) }} />
      </div>
      <small>{known ? 'Their strength' : 'You think they\'re'} {rangeText(range)}. You're {yours}.</small>
    </>
  );
}
