const LOOKS = [
  { suit: '#4a2f3f', sleeve: '#402837', neck: '#8a5a42', face: '#96634a' },
  { suit: '#3b3350', sleeve: '#332c46', neck: '#c98d6b', face: '#d79c78' },
];

interface Props {
  x: number;
  look: number;
}

export function Goon({ x, look }: Props) {
  const { suit, sleeve, neck, face } = LOOKS[look % LOOKS.length];
  return (
    <g transform={`translate(${x} 174) scale(1.08)`}>
      <ellipse rx="32" ry="5" fill="#0008" />
      <path d="M-17-36h14V0h-15zM3-36h14L18 0H4z" fill="#15101c" />
      <path d="M-27-90q27-13 54 0l-6 58h-42z" fill={suit} />
      <path d="M4-96q15 0 23 6l-6 58H6z" fill="#0003" />
      <path d="M-27-90l-9 44 10 3 9-32zM27-90l9 44-10 3-9-32z" fill={sleeve} />
      <path d="M-9-95L0-66l9-29z" fill="#fbeedb" />
      <path d="M-3-90h6l2 18-5 6-5-6z" fill="#8fe0c8" />
      <path d="M-9-108h18v12q-9 9-18 0z" fill={neck} />
      <circle cy="-112" r="13" fill={face} />
      <path d="M-12-115h10v5h-10zM2-115h10v5H2zM-3-114h6v2h-6z" fill="#15101c" />
    </g>
  );
}
