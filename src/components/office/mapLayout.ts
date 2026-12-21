import type { PlaceId } from '../../game/types';

export interface District {
  /** Outline on a 600 by 640 map. */
  path: string;
  label: { x: number; y: number };
  /** Where each of the four lots sits. */
  lots: { x: number; y: number }[];
}

const row = (x: number, y: number, step = 58) => [0, 1, 2, 3].map(i => ({ x: x + i * step, y }));

/** A cartoon of the city, not a street map. */
export const DISTRICTS: Record<PlaceId, District> = {
  bronx: { path: 'M232 18Q330 0 470 14Q560 24 566 70Q564 126 470 134Q360 146 262 130Q212 116 232 18z', label: { x: 262, y: 48 }, lots: row(302, 90) },
  harlem: { path: 'M150 150Q300 134 404 154Q418 204 398 246Q270 262 128 246Q124 190 150 150z', label: { x: 162, y: 180 }, lots: row(182, 218) },
  park: { path: 'M124 260Q200 270 262 266L256 408Q170 414 96 398Q94 320 124 260z', label: { x: 128, y: 290 }, lots: [{ x: 150, y: 324 }, { x: 214, y: 324 }, { x: 148, y: 381 }, { x: 212, y: 381 }] },
  midtown: { path: 'M276 266Q350 264 394 260Q392 330 372 398Q320 412 270 408z', label: { x: 286, y: 290 }, lots: [{ x: 300, y: 324 }, { x: 358, y: 324 }, { x: 300, y: 381 }, { x: 358, y: 381 }] },
  brooklyn: { path: 'M424 288Q540 280 582 340Q596 440 548 506Q440 524 330 506Q316 446 376 424Q414 380 424 288z', label: { x: 446, y: 326 }, lots: [{ x: 462, y: 366 }, { x: 530, y: 366 }, { x: 420, y: 462 }, { x: 500, y: 462 }] },
  coney: { path: 'M246 536Q380 520 520 534Q560 560 526 604Q390 626 250 610Q206 580 246 536z', label: { x: 262, y: 558 }, lots: row(292, 588) },
};
