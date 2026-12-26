import type { GameState, PlaceId, Turf } from '../types';

/** Before strength was hidden, every game had the same crews: strength at the start, and what their supplier sent. */
const BEFORE: Partial<Record<PlaceId, readonly [start: number, backup: number]>> = { harlem: [45, 40], park: [30, 20], midtown: [65, 60], brooklyn: [50, 45], coney: [35, 25] };
/** What they made a week per point of strength, so peace costs what it did the day you load the save. */
const WEEKLY_BEFORE = 2000;

/** Saves from before keep every crew as strong as it was. You stop seeing the numbers, except in a war that's already going. */
export function upgradeTurf(turfs: GameState['turf']): GameState['turf'] {
  return Object.fromEntries(Object.entries(turfs).map(([place, turf]) => [place, turf.start === undefined ? fill(turf, place as PlaceId) : turf]));
}

function fill(turf: Turf, place: PlaceId): Turf {
  const [start, backup] = BEFORE[place]!;
  return {
    ...turf, start, backup, weekly: Math.max(1, turf.strength) * WEEKLY_BEFORE, slump: 0,
    ...(turf.status === 'war' ? { open: true } : {}),
  };
}
