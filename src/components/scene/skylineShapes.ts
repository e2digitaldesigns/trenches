import { GROUND, LEFT, RIGHT } from './street';

export interface LitWindow {
  x: number;
  y: number;
  opacity: number;
}

export interface Building {
  x: number;
  y: number;
  width: number;
  height: number;
  waterTower: boolean;
  windows: LitWindow[];
}

function seeded(seed: number) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

/** Lays out a row of random buildings. The same seed always gives the same skyline. */
export function layOutBuildings(seed: number, low: number, high: number, lit: boolean): Building[] {
  const random = seeded(seed);
  const buildings: Building[] = [];
  for (let x = LEFT; x < RIGHT;) {
    const width = 45 + random() * 55;
    const height = low + random() * (high - low);
    const y = GROUND - height;
    const waterTower = random() < 0.35;
    const windows: LitWindow[] = [];
    if (lit) {
      for (let wy = y + 12; wy < GROUND - 10; wy += 18) {
        for (let wx = x + 8; wx < x + width - 10; wx += 14) {
          if (random() < 0.33) windows.push({ x: wx, y: wy, opacity: 0.45 + random() * 0.5 });
        }
      }
    }
    buildings.push({ x, y, width, height, waterTower, windows });
    x += width;
  }
  return buildings;
}
