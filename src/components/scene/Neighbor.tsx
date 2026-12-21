export interface Look {
  coat: string;
  shade: string;
  legs: string;
  skin: string;
  hair: string;
  /** Long hair falls behind the shoulders. */
  long?: boolean;
}

interface Props {
  x: number;
  look: Look;
}

/** Somebody from the neighborhood, holding out a hand. */
export function Neighbor({ x, look: { coat, shade, legs, skin, hair, long } }: Props) {
  return (
    <g transform={`translate(${x} 174)`}>
      <ellipse rx="26" ry="5" fill="#0008" />
      {long && <path d="M-15-112q15-14 30 0l3 34h-36z" fill={hair} />}
      <path d="M-12-36h10V0h-13zM2-36h10L15 0H3z" fill={legs} />
      <path d="M-18-88q18-9 36 0l3 62h-42z" fill={coat} />
      <path d="M2-92q11 0 16 4l3 62H4z" fill={shade} />
      <path d="M-18-86l-20 22-14-8-3 7 18 12 24-20z" fill={coat} />
      <circle cx="-55" cy="-69" r="5" fill={skin} />
      <path d="M18-88l8 38-8 3-7-28z" fill={shade} />
      <path d="M-6-100H6v13q-6 6-12 0z" fill={skin} />
      <circle cy="-106" r="12" fill={skin} />
      <path d="M-13-106q-1-15 13-15t13 15q-6-8-13-8t-13 8z" fill={hair} />
    </g>
  );
}
