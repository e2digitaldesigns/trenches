interface Props {
  x: number;
  y: number;
  /** How full the coat is, from 0 to 1. A fuller coat is wider. */
  fullness: number;
  scale: number;
}

export function Hero({ x, y, fullness, scale }: Props) {
  const w = 34 + fullness * 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="6" rx={w + 14} ry="6" fill="#0007" />
      <path d="M-16-26h13V-2h-17zM4-26h13l3 24H4z" fill="#1b0c16" />
      <path d={`M-20-104Q0-118 20-104L${w}-20Q0-8 ${-w}-20z`} fill="#c99a63" />
      <path d={`M4-110Q14-110 20-104L${w}-20Q22-14 6-13z`} fill="#9a6c45" />
      <path d="M-19-102q-20 24-17 54l11 2 9-30zM19-102q20 24 17 54l-11 2-9-30z" fill="#b5854f" />
      <path d="M-13-108L0-76l13-32z" fill="#fbeedb" />
      <path d="M-3-102h6l2 24-5 6-5-6z" fill="#ff6f4e" />
      <path d="M-15-109L-4-78l-13-14zM15-109L4-78l13-14z" fill="#dcb27c" />
      <path d={`M${-w * 0.72}-56H${w * 0.72}`} stroke="#6e472f" strokeWidth="6" />
      <path d="M-11-130h22v14q-11 14-22 0z" fill="#7d4a33" />
      <path d="M-13-134h26v10H-13z" fill="#241019" />
      <path d="M-22-134q22 7 44 0l-7-5-3-15q-12-6-24 0l-3 15z" fill="#4a2436" />
      <path d="M-12-143q12 4 24 0" stroke="#ff6f4e" strokeWidth="4" fill="none" />
    </g>
  );
}
