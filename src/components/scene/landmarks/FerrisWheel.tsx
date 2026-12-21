const CABINS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6;
  return { x: 690 + 100 * Math.cos(angle), y: 152 + 100 * Math.sin(angle), color: i % 2 ? '#8fe0c8' : '#ff6f4e' };
});

export function FerrisWheel() {
  return (
    <>
      <path d="M640 290l50-138 50 138" fill="none" stroke="#7d3b5e" strokeWidth="9" />
      <circle cx="690" cy="152" r="100" fill="none" stroke="#ffc2a0" strokeWidth="5" />
      {CABINS.map(({ x, y, color }) => (
        <g key={`${x},${y}`}>
          <path d={`M690 152L${x} ${y}`} stroke="#ffc2a0" strokeWidth="2" />
          <circle cx={x} cy={y} r="9" fill={color} />
        </g>
      ))}
    </>
  );
}
