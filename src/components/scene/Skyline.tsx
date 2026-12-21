import { memo } from 'react';
import { layOutBuildings } from './skylineShapes';

interface Props {
  seed: number;
  low: number;
  high: number;
  color: string;
  /** Color of lit windows. Leave out for a dark skyline. */
  light?: string;
}

export const Skyline = memo(function Skyline({ seed, low, high, color, light }: Props) {
  return layOutBuildings(seed, low, high, !!light).map(({ x, y, width, height, waterTower, windows }) => (
    <g key={x} fill={color}>
      <rect x={x} y={y} width={width + 1} height={height} />
      {waterTower && <path d={`M${x + width * 0.3} ${y}v-16h16v16zM${x + width * 0.3 - 2} ${y - 15}l10-9 10 9z`} />}
      {windows.map(w => <rect key={`${w.x},${w.y}`} x={w.x} y={w.y} width="6" height="9" fill={light} opacity={w.opacity} />)}
    </g>
  ));
});
