import { INTEL } from '../config/turf';
import type { CrewReport, GameState, Range, Turf } from '../types';

/** Whether a report still tells you how strong they are, and why not. */
export type ReportState = 'good' | 'old' | 'beaten' | 'ruledOut' | 'none';

/** What a report says about their strength today. The top goes up as it gets old, and you know he's stronger than you were if he turned you down. */
export function strengthFrom(s: GameState, turf: Turf, report: CrewReport): { state: ReportState; range: Range | null } {
  if (!report.strength) return { state: 'none', range: null };
  if (report.beaten) return { state: 'beaten', range: report.strength };
  const [low, high] = report.strength;
  const top = high + Math.floor((s.day - report.about) * (turf.warred ? INTEL.growsAfterWar : INTEL.growsPerDay));
  const { above = 0 } = turf;
  if (top <= above) return { state: 'ruledOut', range: [low, top] };
  const range: Range = [Math.max(low, above + 1), top];
  return { state: range[1] - range[0] <= INTEL.widest ? 'good' : 'old', range };
}

const usable = (s: GameState, turf: Turf) => (report: CrewReport) => strengthFrom(s, turf, report).state === 'good';

/** The one you picked, or the newest that has what you need. */
function choose(turf: Turf, has: (report: CrewReport) => boolean): CrewReport | undefined {
  const { reports = [], trusted } = turf;
  return reports.find(r => r.id === trusted && has(r)) ?? reports.find(has);
}

/** The report you're going by for their strength. */
export const reportInUse = (s: GameState, turf: Turf) => choose(turf, usable(s, turf));
/** The newest one that's still good for their strength. */
export const newestReport = (s: GameState, turf: Turf) => turf.reports?.find(usable(s, turf));
export const backupReport = (turf: Turf) => choose(turf, r => !!r.backup);
export const incomeReport = (s: GameState, turf: Turf) => choose(turf, r => !!r.income && s.day - r.about <= INTEL.incomeDays);

/** Newest first, going by the day it's about. */
export function addReport(turf: Turf, report: Omit<CrewReport, 'id'>): CrewReport {
  const { reports = [] } = turf;
  const added = { ...report, id: 1 + Math.max(0, ...reports.map(r => r.id)) };
  const all = [added, ...reports].sort((a, b) => b.about - a.about || b.id - a.id);
  const [extra] = all.length > INTEL.kept ? all.filter(r => r.id !== turf.trusted).slice(-1) : [];
  // The one you're going by never falls off the end.
  turf.reports = all.filter(r => r !== extra);
  return added;
}

/** Somebody new talks. You keep going by the report you're on, unless it's no use anymore. */
export function hearReport(s: GameState, turf: Turf, report: Omit<CrewReport, 'id'>): CrewReport {
  const using = reportInUse(s, turf);
  if (using) turf.trusted = using.id;
  else delete turf.trusted;
  return addReport(turf, report);
}

/** You beat them, so whatever you heard before about their strength is over. */
export function outdate(turf: Turf) {
  for (const report of turf.reports ?? []) report.beaten = true;
  if (turf.lost) turf.lost.beaten = true;
  delete turf.trusted;
}

/** Decide who to believe. Without a report, you go back to the newest. */
export function trustReport(s: GameState, turf: Turf, id: number | null): boolean {
  if (id === null) {
    if (turf.trusted === undefined) return false;
    delete turf.trusted;
    return true;
  }
  const report = turf.reports?.find(r => r.id === id);
  if (!report || turf.trusted === id || !usable(s, turf)(report)) return false;
  turf.trusted = id;
  return true;
}
