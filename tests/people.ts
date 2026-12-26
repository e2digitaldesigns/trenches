import type { Lawyer, Talent } from '../src/game/types';

/** Someone average, with plenty of room to grow, from a borough the tests rarely use. */
export const talent: Talent = { smarts: 50, nerve: 50, potential: 100, scouted: 100, home: 'coney', connections: 0, knows: null };

/** A middling lawyer who's neither clean nor dirty. */
export const counsel: Lawyer = { id: 50, name: 'Ms. Calloway', type: 'criminal', skill: 60, connections: 50, knows: null, ethics: 60, potential: 100, scouted: 100, wage: 1000 };
