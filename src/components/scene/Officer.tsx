interface Props {
  x: number;
  /** The sergeant wears a brighter uniform. */
  lead?: boolean;
}

export function Officer({ x, lead = false }: Props) {
  const uniform = lead ? '#2f62c9' : '#274a94';
  return (
    <g transform={`translate(${x} 172)`}>
      <ellipse rx="26" ry="5" fill="#0008" />
      <path d="M-13-34h11V0h-12zM3-34h11L16 0H4z" fill="#141a33" />
      <path d="M-19-88q19-9 38 0l-3 56h-32z" fill={uniform} />
      <path d="M2-92q12 0 17 4l-3 56H4z" fill="#1c3a7a" />
      <path d="M16-84l-44 10 2 9 44-6z" fill={uniform} />
      <path d="M-19-37h37v6h-37z" fill="#141a33" />
      <circle cy="-103" r="11" fill="#d79c78" />
      <path d="M-17-108h30q-1-13-15-13-13 0-15 13z" fill="#141a33" />
      <path d="M-9-76l3 6 6 1-5 4 1 7-5-4-6 4 2-7-5-4 6-1z" fill="#ffd98a" />
    </g>
  );
}
