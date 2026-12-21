import { ESTATE } from './config/estate';
import { STAGES } from './config/stages';
import { rollConsigliere } from './consigliere/hire';
import { rollCandidates } from './crew/candidates';
import { rollLawyer } from './crew/lawyer';
import { rollMuscle } from './crew/muscle';
import { openEstate } from './estate/open';
import { say } from './log';
import { isEndless, worth } from './selectors';
import type { GameState, StageId } from './types';

const OPENING: Partial<Record<StageId, (s: GameState) => void>> = {
  crew: s => {
    rollCandidates(s);
    rollMuscle(s);
    rollLawyer(s);
    rollConsigliere(s);
  },
  estate: openEstate,
};

/** Opens the next stage once it's built and you've earned it. Only endless games have stages. */
export function checkStage(s: GameState, stages = STAGES) {
  if (!isEndless(s) || s.over) return;
  if (s.stage === 'crew' && !s.tipped && worth(s) >= ESTATE.tipAt) {
    s.tipped = true;
    s.notices.push({ type: 'bankTip' });
  }
  const next = stages[stages.findIndex(stage => stage.id === s.stage) + 1];
  if (!next?.built || worth(s) < next.opensAt || (next.needsLieutenant && s.lieutenant === null)) return;
  s.stage = next.id;
  OPENING[next.id]?.(s);
  s.pending.push({ type: 'stage', stage: next.id });
  say(s, `You've moved up. New stage: ${next.title.toLowerCase()}.`, 'good');
}
