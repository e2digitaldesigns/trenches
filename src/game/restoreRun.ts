import { MODE_ORDER } from './config/modes';
import { RULES, RULES_VERSION } from './config/rules';
import { TENANTS } from './config/trouble';
import { trimBag } from './crew/stock';
import { fillPeople } from './crew/fillPeople';
import { upgradeCrew } from './crew/upgradeCrew';
import { upgradeRatings } from './crew/upgradeRatings';
import { newGame } from './newGame';
import { replay, type Run } from './run';
import { RESPECT } from './config/respect';
import { newStanding } from './respect';
import { stashed } from './selectors';
import { upgradeTurf } from './turf/upgradeTurf';
import { BODEGAS } from './config/bodegas';
import { GOODS } from './config/goods';
import type { GameState, Pending, PlaceId, Property } from './types';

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
  const state = fillPeople(upgradeRatings(upgradeCrew({ ...old, crew: old.crew ?? [], candidates: old.candidates ?? [], nextRunnerId: old.nextRunnerId ?? 1, notices: [] })));
  // Stash space used to be free, so an older save gets enough to hold what's already in there.
  const stashSpace = state.stashSpace ?? Math.ceil(stashed({ ...base, ...state }) / RULES.stashBonus) * RULES.stashBonus;
  const restored: GameState = { ...base, ...state, stashSpace, salesLog: state.salesLog ?? { since: state.day, days: [] }, turf: state.turf ? upgradeTurf(state.turf, seed) : base.turf, rusk: state.rusk ?? base.rusk, town: oldSetUp(state.town ?? base.town, state), stu: state.stu ?? base.stu, ...oldRespect(state), properties: (state.properties ?? []).map(fillProperty),  pending: state.pending.map(fillArrest), report: { ...base.report, ...state.report }, record: { ...base.record, ...state.record } };
  restored.crew = restored.crew.map(r => ({ ...r, post: r.post && { ...r.post } }));
  restored.stash = { ...restored.stash };
  restored.stashPaid = { ...restored.stashPaid };
  for (const { post } of restored.crew) if (post) trimBag(restored, post);
  return { rules, seed, days, moves, state: restored };
}

/** A bodega setup from before they were tracked: find it in the log so you can still go after whoever did it. */
function oldSetUp(town: GameState['town'], state: GameState): GameState['town'] {
  // An early guess at the loss came out far too low, so guess again.
  if ((town.setUp && town.setUp.loss >= 10000) || !state.log) return town;
  for (const entry of state.log) {
    if (entry.day < state.day - 30) break;
    const m = /Narcotics hit (.+?) the minute you walked in, and took the (\d+) you brought/.exec(entry.text);
    if (!m) continue;
    const place = (Object.keys(BODEGAS) as PlaceId[]).find(p => BODEGAS[p]!.name === m[1]);
    if (!place) return town;
    // The log doesn't say which drug, so guess the priciest one at its usual price. Only big dealers get set up.
    const each = Math.max(...GOODS.map(g => Math.round((g.min + g.max) / 2)));
    return { ...town, setUp: { ...town.setUp, place, day: entry.day, loss: Math.round(Number(m[2]) * each), culprit: 'rusk' } };
  }
  return town;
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
