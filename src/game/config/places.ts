import type { PlaceId } from '../types';

export interface Place {
  id: PlaceId;
  name: string;
  line: string;
  color: string;
  /** The shark, the bank and the stash are here. */
  home?: boolean;
  hospital?: boolean;
  charity?: string;
}

export const PLACES: readonly Place[] = [
  { id: 'bronx', name: 'The Bronx', line: '4', color: '#1f8a4c', home: true },
  { id: 'harlem', name: 'Harlem', line: 'A', color: '#2f62c9', hospital: true },
  { id: 'park', name: 'Central Park', line: 'B', color: '#d9591c', charity: 'Park Kids Fund' },
  { id: 'midtown', name: 'Midtown', line: '7', color: '#a23a9e' },
  { id: 'brooklyn', name: 'Brooklyn', line: 'L', color: '#77787b', charity: 'Brooklyn Soup Kitchen' },
  { id: 'coney', name: 'Coney Island', line: 'F', color: '#c73a2b' },
];

export const placeById = (id: PlaceId): Place => PLACES.find(p => p.id === id)!;
