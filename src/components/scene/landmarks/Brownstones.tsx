const HOUSES = [
  { x: 400, color: '#6b2c3c' }, { x: 490, color: '#59243a' }, { x: 580, color: '#743240' }, { x: 670, color: '#59243a' },
];
const WINDOWS = [12, 52].flatMap(dx => [150, 200].map(y => ({ dx, y })));

export function Brownstones() {
  return HOUSES.map(({ x, color }, i) => (
    <g key={x}>
      <rect x={x} y="130" width="88" height="160" fill={color} />
      <rect x={x - 2} y="122" width="92" height="12" fill="#8f4550" />
      {WINDOWS.map(({ dx, y }) => (
        <path key={`${dx},${y}`} d={`M${x + dx} ${y + 34}v-26q12-14 24 0v26z`} fill={(i + dx + y) % 3 ? '#ffce93' : '#3a1730'} />
      ))}
    </g>
  ));
}
