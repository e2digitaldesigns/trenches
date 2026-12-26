import { STREET_MONEY, rivalAt } from '../config/turf';
import { say } from '../log';
import { between, chance, pick, spread } from '../rng';
import type { CrewReport, GameState, Informant, PlaceId, Quality, Range, Turf } from '../types';
import { look } from './guess';
import { hearReport } from './reports';
import { reportLine } from './reportText';
import { thousands } from './thousands';

/** How far off a wrong answer is, at least and at most, and the lowest and highest it can land. */
export interface Miss {
  off: readonly [number, number];
  within: readonly [number, number];
}

/** One answer about a number of people. Nothing marks a wrong one. A liar makes it sound smaller if there's room to. */
export function hear(s: GameState, truth: number, { half, truth: odds }: Quality, { off, within: [low, high] }: Miss, lying = false): Range {
  if (chance(s, odds)) return look(s, truth, { off: half, half });
  const miss = between(s, off[0], off[1]);
  const [under, over] = [Math.max(low, truth - miss), Math.min(high, truth + miss)];
  // A small crew can't sound much smaller, so that one comes out too high.
  const way = lying || chance(s, 0.5) ? [under, over] : [over, under];
  return look(s, way.find(n => Math.abs(n - truth) >= off[0]) ?? over, { off: 0, half });
}

/** One answer about what they make in a week. */
export function hearIncome(s: GameState, { weekly, slump }: Turf, { incomeHalf, truth }: Quality): Range {
  const real = weekly * (1 - slump);
  const middle = real * (chance(s, truth) ? spread(s, [1 - incomeHalf / 2, 1 + incomeHalf / 2]) : spread(s, pick(s, STREET_MONEY.wrong.income)));
  return [thousands(middle * (1 - incomeHalf)), thousands(middle * (1 + incomeHalf))];
}

type Told = Required<Pick<CrewReport, 'strength' | 'income' | 'backup'>>;

/** Everything somebody could tell you about a crew. Each answer is right or wrong by itself. */
export const hearAll = (s: GameState, turf: Turf, got: Quality): Told => ({
  strength: hear(s, turf.strength, got, STREET_MONEY.wrong.strength), income: hearIncome(s, turf, got), backup: hear(s, turf.backup, got, STREET_MONEY.wrong.backup),
});

/** What their boss wants you to hear. It looks like any other answer, and he never contradicts himself. */
export function hearLies(s: GameState, turf: Turf, got: Quality, fed: NonNullable<Informant['fed']>): Told {
  const half = { off: got.half, half: got.half };
  return {
    strength: look(s, Math.round(turf.strength * fed.strength), half),
    income: hearIncome(s, { ...turf, weekly: turf.weekly * fed.income }, { ...got, truth: 1 }),
    backup: look(s, Math.round(turf.backup * fed.backup), half),
  };
}

/** Somebody you haven't heard from lately. */
export function someone(s: GameState, turf: Turf, people: readonly string[]): string {
  const heard = turf.reports?.map(r => r.who) ?? [];
  const fresh = people.filter(who => !heard.includes(who));
  return pick(s, fresh.length ? fresh : people);
}

/** Adds it to the list and tells you. You keep going by the report you were already using. */
export function deliver(s: GameState, place: PlaceId, turf: Turf, report: Omit<CrewReport, 'id'>, type: 'crewTalk' | 'informantTalk' = 'crewTalk') {
  const line = reportLine(rivalAt(place)!.crew, hearReport(s, turf, report));
  say(s, line);
  s.notices.push({ type, line: `${line} It's in their profile, under Rivals. Not everything you hear is true.` });
}
