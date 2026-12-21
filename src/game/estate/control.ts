import { LOTS } from '../config/estate';
import { CONTROL } from '../config/trouble';
import type { GameState, PlaceId } from '../types';

export const ownedIn = (s: GameState, place: PlaceId) =>
  LOTS.filter(lot => lot.place === place && s.properties.some(p => p.lot === lot.id && !p.burned)).length;

/** Own enough of a neighborhood and it's yours: people pay more, and your crew is safer. */
export const controls = (s: GameState, place: PlaceId) => ownedIn(s, place) >= CONTROL.needs;

/** Multiplies a chance of trouble in a neighborhood you run. */
export const calmer = (s: GameState, place: PlaceId, kind: 'robberies' | 'arrests' | 'cops') => (controls(s, place) ? CONTROL[kind] : 1);
