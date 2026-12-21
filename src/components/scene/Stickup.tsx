interface Props {
  x: number;
}

/** A mugger standing his ground, hand out for the money. */
export function Stickup({ x }: Props) {
  return (
    <g transform={`translate(${x} 174) scale(1.1)`}>
      <ellipse rx="28" ry="5" fill="#0008" />
      <path d="M-15-40h13V0h-16zM3-40h13l5 40H5z" fill="#1d1a2b" />
      <path d="M-20-92q20-10 40 0l-3 54h-34z" fill="#4b4a63" />
      <path d="M3-97q12 0 17 5l-3 54H4z" fill="#3b3a50" />
      <path d="M-18-90l-34 18 4 9 36-13z" fill="#454459" />
      <path d="M-51-73l-11-1 1 7 13 3z" fill="#c98d6b" />
      <path d="M20-90l8 40-9 3-9-33z" fill="#3b3a50" />
      <circle cy="-108" r="14" fill="#4b4a63" />
      <path d="M-13-115h16v16q-9 5-15-1z" fill="#c98d6b" />
      <path d="M-14-111H4v6h-18z" fill="#15101c" />
    </g>
  );
}
