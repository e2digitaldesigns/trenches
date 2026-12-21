import { CREW } from '../config/crew';
import type { Candidate, Driver, GameState, Runner } from '../types';
import { shareFor } from './candidates';

/** How runners looked when they were given money instead of product. */
interface OldRunner extends Omit<Runner, 'post' | 'share' | 'rep'> {
  share?: number;
  post: (Runner['post'] & { budget?: number }) | null;
}

/** Two drivers to choose from, so an older save isn't stuck without one. */
const FIRST_DRIVERS: readonly Omit<Driver, 'id'>[] = [{ name: 'Wheels', skill: 2, wage: 1400 }, { name: 'Dash', skill: 4, wage: 2600 }];

/** Moves an older save to the percentage system. Whatever money the runners had goes back into your cash. */
export function upgradeCrew(state: GameState): GameState {
  const crew = state.crew as OldRunner[];
  if (state.stage === 'street' || state.drivers) return state;
  const s: GameState = { ...state, drivers: [], tips: [], notices: [{ type: 'newCrewRules' }] };
  s.cash += crew.reduce((sum, r) => sum + (r.post?.budget ?? 0), 0);
  s.crew = crew.map(r => ({
    id: r.id, name: r.name, skill: r.skill, heat: r.heat, loyalty: r.loyalty, hiredOn: r.hiredOn, skimmed: r.skimmed,
    share: shareFor(r.skill), rep: CREW.repStart, reports: [], goals: [],
    post: r.post && { place: r.post.place, good: r.post.good, stock: 0, paid: 0 },
  }));
  s.candidates = state.candidates.map((c: Candidate) => ({ id: c.id, name: c.name, skill: c.skill, heat: c.heat, loyalty: c.loyalty, share: shareFor(c.skill) }));
  s.driverCandidates = FIRST_DRIVERS.map((d, i) => ({ ...d, id: state.nextRunnerId + i }));
  s.nextRunnerId = state.nextRunnerId + FIRST_DRIVERS.length;
  return s;
}
