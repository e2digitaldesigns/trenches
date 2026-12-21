const WINDOWS = Array.from({ length: 40 }, (_, i) => ({ x: 570 + (i % 5) * 20, y: 122 + Math.floor(i / 5) * 19, lit: i % 3 > 0 }));

export function MidtownTowers() {
  return (
    <>
      <rect x="560" y="110" width="110" height="180" fill="#43205e" />
      <rect x="578" y="70" width="74" height="50" fill="#4e2769" />
      <rect x="594" y="40" width="42" height="34" fill="#5a2f75" />
      <path d="M604 40l11-38 11 38z" fill="#7c4693" />
      {WINDOWS.map(({ x, y, lit }) => <rect key={`${x},${y}`} x={x} y={y} width="8" height="11" fill={lit ? '#ffd79a' : '#6c3a86'} />)}
      <rect x="420" y="160" width="110" height="130" fill="#361a50" />
      <rect x="432" y="172" width="86" height="44" fill="#ff6f4e" />
      <rect x="440" y="180" width="70" height="28" fill="#fbeedb" />
      <rect x="700" y="140" width="100" height="150" fill="#361a50" />
      <rect x="716" y="156" width="34" height="90" fill="#8fe0c8" />
    </>
  );
}
