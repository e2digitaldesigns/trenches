export function LaundromatFront() {
  return (
    <>
      <rect x="110" y="62" width="220" height="106" fill="#6b2c3c" />
      <rect x="110" y="62" width="220" height="24" fill="#8fe0c8" />
      <path d="M128 74h90M232 74h78" stroke="#1d5a4c" strokeWidth="6" strokeDasharray="14 6" />
      <rect x="124" y="98" width="146" height="58" fill="#ffe2ad" />
      {[148, 197, 246].map(x => (
        <g key={x}>
          <rect x={x - 19} y="110" width="38" height="46" fill="#fbeedb" />
          <circle cx={x} cy="136" r="13" fill="#2f62c9" />
          <path d={`M${x - 9} 138q9-8 18 0`} stroke="#8fe0c8" strokeWidth="4" fill="none" />
        </g>
      ))}
      <rect x="284" y="98" width="32" height="70" fill="#3a1730" />
      <rect x="289" y="104" width="22" height="34" fill="#ffc98a" />
    </>
  );
}
