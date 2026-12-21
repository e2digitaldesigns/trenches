interface Props {
  x: number;
  color: string;
}

export function TrainCar({ x, color }: Props) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect y="212" width="270" height="52" rx="6" fill="#c9c2c4" />
      <rect y="246" width="270" height="7" fill={color} />
      <rect y="256" width="270" height="8" fill="#867c86" />
      {[14, 56, 128, 170, 236].map(d => <rect key={d} x={d} y="221" width="24" height="18" rx="2" fill="#ffe2ad" />)}
      {[92, 206].map(d => <rect key={d} x={d} y="219" width="22" height="44" fill="#8f8892" />)}
    </g>
  );
}
