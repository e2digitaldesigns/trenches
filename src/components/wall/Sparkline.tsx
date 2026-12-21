interface Props {
  /** Newest first. */
  prices: readonly number[];
  label: string;
}

const WIDTH = 120;
const HEIGHT = 36;
const PAD = 3;

export function Sparkline({ prices, label }: Props) {
  const low = Math.min(...prices);
  const range = Math.max(...prices) - low || 1;
  const points = [...prices].reverse().map((price, i) => [
    PAD + (i / Math.max(1, prices.length - 1)) * (WIDTH - PAD * 2),
    HEIGHT - PAD - ((price - low) / range) * (HEIGHT - PAD * 2),
  ]);
  const [x, y] = points[points.length - 1];
  return (
    <svg className="sparkline" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <polyline points={points.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')} fill="none" stroke="var(--soft)" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx={x} cy={y} r="2.8" fill="var(--ink)" />
    </svg>
  );
}
