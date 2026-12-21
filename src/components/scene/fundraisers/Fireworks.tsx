const BURSTS = [{ x: 150, y: 54, r: 34, color: '#ffd98a' }, { x: 232, y: 38, r: 28, color: '#8fe0c8' }, { x: 290, y: 78, r: 24, color: '#ff6f4e' }];
const RAYS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);

export function Fireworks() {
  return (
    <>
      {BURSTS.map(({ x, y, r, color }) => (
        <path key={x} stroke={color} strokeWidth="3.5" strokeLinecap="round" d={RAYS.map(a => `M${x + Math.cos(a) * r * 0.4} ${y + Math.sin(a) * r * 0.4}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`).join('')} />
      ))}
      <path d="M0 134h440v20H0z" fill="#1f3a5a" />
      <path d="M0 150h440v20H0z" fill="#7a4a2f" />
      <path d="M0 150h440M0 128h440" stroke="#96613f" strokeWidth="4" />
      <path d="M40 128v26M100 128v26M160 128v26M220 128v26M280 128v26M340 128v26M400 128v26" stroke="#96613f" strokeWidth="4" />
    </>
  );
}
