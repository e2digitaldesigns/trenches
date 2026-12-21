import { MODE_ORDER } from './config/modes';
import { RULES, RULES_VERSION } from './config/rules';
import { newGame } from './newGame';
import { replay, type Run } from './run';
import { stashed } from './selectors';
import type { Pending, Runner } from './types';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Rebuilds a saved run, or returns null if it isn't one.
 * Saves from an older version keep their state, with anything new filled in.
 */
export function restoreRun(saved: unknown): Run | null {
  if (!isObject(saved) || !isObject(saved.state) || !Array.isArray(saved.moves)) return null;
  const { rules, seed, days, moves, state } = saved as unknown as Run;
  if (!Number.isInteger(rules) || !Number.isInteger(seed) || !MODE_ORDER.includes(days)) return null;
  if (state.days !== days || !Number.isFinite(state.cash) || !Array.isArray(state.pending)) return null;
  const base = newGame(days, seed);
  // Stash space used to be free, so an older save gets enough to hold what's already in there.
  const stashSpace = state.stashSpace ?? Math.ceil(stashed({ ...base, ...state }) / RULES.stashBonus) * RULES.stashBonus;
  return { rules, seed, days, moves, state: { ...base, ...state, stashSpace, crew: (state.crew ?? []).map(fillGoals), notices: [], pending: state.pending.map(fillArrest), report: { ...base.report, ...state.report }, record: { ...base.record, ...state.record } } };
}

/** Runners saved before goals were kept start their history over, so the two always line up. */
const fillGoals = (r: Runner): Runner => (r.goals ? r : { ...r, reports: [], goals: [], post: r.post && { ...r.post, given: r.post.budget } });

/** Arrests saved before lawyers existed don't say what was seized. */
const fillArrest = (p: Pending): Pending => (p.type === 'arrest' ? { ...p, seized: p.seized ?? 0, lawyerTried: p.lawyerTried ?? false } : p);

/** For runs that came from somewhere else. Under the current rules, the moves decide the state, not the save. */
export function verifyRun(run: Run): Run | null {
  if (run.rules !== RULES_VERSION) return run;
  try {
    const state = replay(run.days, run.seed, run.moves);
    return state && { ...run, state };
  } catch {
    return null; // a damaged move
  }
}
