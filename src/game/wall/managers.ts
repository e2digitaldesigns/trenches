import { IRS } from '../config/trouble';
import { repair } from '../estate/fires';
import type { GameState, Push } from '../types';
import { onWall } from './stocks';

/** You have better things to do than run laundromats. They push harder when nobody is looking, and fix what burns. */
export function managersDay(s: GameState) {
  if (!onWall(s) || !s.wall.managers) return;
  const push: Push = s.irs.heat > IRS.auditsAt ? 'low' : s.irs.heat < IRS.meetsAt ? 'high' : 'normal';
  for (const p of s.properties) {
    if (p.burned) repair(s, p.lot);
    p.push = push;
  }
}

export function toggleManagers(s: GameState): boolean {
  if (!onWall(s)) return false;
  s.wall.managers = !s.wall.managers;
  return true;
}
