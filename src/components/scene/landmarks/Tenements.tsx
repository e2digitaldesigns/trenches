const FLOORS = [140, 174, 208, 242];

export function Tenements() {
  return [430, 700].map(x => (
    <g key={x} transform={`translate(${x} 0)`}>
      <rect y="120" width="120" height="170" fill="#3b1a35" />
      <rect x="-6" y="114" width="132" height="10" fill="#50253f" />
      {FLOORS.map((y, i) => (
        <g key={y}>
          <rect x="20" y={y} width="80" height="3" fill="#7a3a4c" />
          <rect x="28" y={y + 6} width="16" height="18" fill="#ffc98a" />
          <rect x="74" y={y + 6} width="16" height="18" fill={i % 2 ? '#ffc98a' : '#5a2b44'} />
          <path d={`M24 ${y}l70 34`} stroke="#7a3a4c" strokeWidth="3" />
        </g>
      ))}
    </g>
  ));
}
