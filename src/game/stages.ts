import { STAGES } from './config/stages';
import { rollCandidates } from './crew/candidates';
import { rollLawyer } from './crew/lawyer';
import { rollMuscle } from './crew/muscle';
import { say } from './log';
import { isEndless, worth } from './selectors';
import type { GameState } from './types';

/** Opens the next stage once it's built and you're rich enough. Only endless games have stages. */
export function checkStage(s: GameState, stages = STAGES) {
  if (!isEndless(s) || s.over) return;
  const next = stages[stages.findIndex(stage => stage.id === s.stage) + 1];
  if (!next?.built || worth(s) < next.opensAt) return;
  s.stage = next.id;
  if (next.id === 'crew') {
    rollCandidates(s);
    rollMuscle(s);
    rollLawyer(s);
  }
  s.pending.push({ type: 'stage', stage: next.id });
  say(s, `You've moved up. New stage: ${next.title.toLowerCase()}.`, 'good');
}
