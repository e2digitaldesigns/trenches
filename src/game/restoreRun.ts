import { MODE_ORDER } from './config/modes';
import { RULES, RULES_VERSION } from './config/rules';
import { TENANTS } from './config/trouble';
import { upgradeCrew } from './crew/upgradeCrew';
import { newGame } from './newGame';
import { replay, type Run } from './run';
import { RESPECT } from './config/respect';
import { newStanding } from './respect';
import { stashed } from './selectors';
import type { GameState, Pending, Property } from './types';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Rebuilds a saved run, or returns null if it isn't one.
 * Saves from an older version keep their state, with anything new filled in.
 */
export function restoreRun(saved: unknown): Run | null {
  if (!isObject(saved) || !isObject(saved.state) || !Array.isArray(saved.moves)) return null;
  const { rules, seed, days, moves, state: old } = saved as unknown as Run;
  if (!Number.isInteger(rules) || !Number.isInteger(seed) || !MODE_ORDER.includes(days)) return null;
  if (old.days !== days || !Number.isFinite(old.cash) || !Array.isArray(old.pending)) return null;
  const base = newGame(days, seed);
  const state = upgradeCrew({ ...old, crew: old.crew ?? [], candidates: old.candidates ?? [], nextRunnerId: old.nextRunnerId ?? 1, notices: [] });
  // Stash space used to be free, so an older save gets enough to hold what's already in there.
  const stashSpace = state.stashSpace ?? Math.ceil(stashed({ ...base, ...state }) / RULES.stashBonus) * RULES.stashBonus;
  return { rules, seed, days, moves, state: { ...base, ...state, stashSpace, salesLog: state.salesLog ?? { since: state.day, days: [] }, turf: state.turf ?? base.turf, rusk: state.rusk ?? base.rusk, town: state.town ?? base.town, stu: state.stu ?? base.stu, ...oldRespect(state), properties: (state.properties ?? []).map(fillProperty),  pending: state.pending.map(fillArrest), report: { ...base.report, ...state.report }, record: { ...base.record, ...state.record } } };
}

/** Saves from before every borough had its own respect counted it from 0 to 5. */
function oldRespect(state: Partial<GameState>): Pick<GameState, 'respect' | 'standing'> | object {
  if (state.standing || state.respect === undefined) return {};
  const level = Math.min(RESPECT.max, Math.round((state.respect * RESPECT.start) / 3));
  return { respect: level, standing: newStanding(level) };
}

/** Buildings bought before tenants and fires existed. */
const fillProperty = (p: Property): Property => ({ ...{ rent: 'fair', mood: TENANTS.startMood, strikeUntil: 0, closedUntil: 0, burned: false }, ...p });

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
