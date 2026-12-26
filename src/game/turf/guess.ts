import { INTEL } from '../config/turf';
import { between } from '../rng';
import type { GameState, Guard, PlaceId, Range, Turf } from '../types';
import { might } from './might';
import { reachOdds, winOdds } from './turf';

/** What you make of a number you only got a look at. Now and then it misses the truth. */
export function look(dice: { rng: number }, truth: number, { off, half }: { off: number; half: number } = INTEL.look): Range {
  const middle = truth + between(dice, -off, off);
  const low = Math.max(INTEL.lowest, middle - half);
  return [low, Math.max(low + half, middle + half)];
}

const exactly = (n: number): Range => [n, n];

/** You know the real numbers for a crew that works for you, one that's finished, and a war from before they were hidden. */
export const isKnown = ({ open, status }: Turf) => !!open || status === 'joined' || status === 'gone';

const useful = (range?: Range): Range | null => (range && range[1] - range[0] <= INTEL.widest ? range : null);

/** How strong you think a crew is, without anyone their supplier sent. Null when you don't know enough to say. */
export function strengthRange(s: GameState, turf: Turf): Range | null {
  if (isKnown(turf)) return exactly(turf.strength);
  if (!turf.guess) return null;
  const { range: [low, high], on } = turf.guess;
  return useful([low, high + Math.floor((s.day - on) * (turf.warred ? INTEL.growsAfterWar : INTEL.growsPerDay))]);
}

/** How many people you think their supplier can send. */
export const backupRange = (turf: Turf): Range | null => (isKnown(turf) ? exactly(turf.backup) : useful(turf.backupGuess));

/** How many of their supplier's people you think are still there. */
export function helpRange(turf: Turf): Range | null {
  const { status, help, helpGuess } = turf;
  if (status !== 'war' || !help) return exactly(0);
  return isKnown(turf) ? exactly(help) : useful(helpGuess) ?? backupRange(turf);
}

/** Everything you think you'd be up against. */
export function crewRange(s: GameState, turf: Turf): Range | null {
  const [crew, help] = [strengthRange(s, turf), helpRange(turf)];
  return crew && help && [crew[0] + help[0], crew[1] + help[1]];
}

/** Your chance of winning a fight, from the worst case to the best, going by what you think you know. */
export function oddsRange(s: GameState, turf: Turf, guards: readonly Guard[]): Range | null {
  const range = crewRange(s, turf);
  const yours = might(s, guards);
  return range && [winOdds(yours, range[1]), winOdds(yours, range[0])];
}

/** Chance they come for you on any day at war, going by what you think you know. */
export function reachRange(s: GameState, place: PlaceId, turf: Turf): Range | null {
  const range = crewRange(s, turf);
  return range && [reachOdds(place, turf, range[0]), reachOdds(place, turf, range[1])];
}

/** Rusk took a known amount off a crew, so what you think moves too. */
export function guessWeaker(s: GameState, turf: Turf, by: number) {
  const range = strengthRange(s, turf);
  const down = (n: number) => Math.max(INTEL.lowest, n - by);
  if (range) turf.guess = { range: [down(range[0]), down(range[1])], on: s.day };
  if (turf.above !== undefined) turf.above = down(turf.above);
}

/** You won a fight, so your people got a look at whoever they fought. */
export function lookAfterWin(s: GameState, turf: Turf, blocked: number, damage: number) {
  if (blocked) turf.helpGuess = turf.help ? look(s, turf.help) : exactly(0);
  if (damage <= blocked) return;
  turf.guess = { range: look(s, turf.strength), on: s.day };
  delete turf.above;
}

/** He turned you down for being weaker. It tells you that much and no more. */
export function turnedDown(s: GameState, turf: Turf, than: number) {
  turf.above = Math.max(than, turf.above ?? 0);
  // What you thought you knew was wrong.
  const range = strengthRange(s, turf);
  if (range && range[1] <= than) delete turf.guess;
  else if (range && range[0] <= than) turf.guess = { range: [than + 1, range[1]], on: s.day };
}
