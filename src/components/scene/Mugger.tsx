interface Props {
  x: number;
}

/** Running off to the right with a fistful of cash. */
export function Mugger({ x }: Props) {
  return (
    <g transform={`translate(${x} 172)`}>
      <ellipse rx="34" ry="5" fill="#0008" />
      <path d="M-4-44l-22 20-16 4 3 10 22-5 22-20zM2-44l20 22-4 22h12l5-26-18-24z" fill="#1d1a2b" />
      <path d="M-14-90q18-8 34 4l-8 46h-28z" fill="#4b4a63" />
      <path d="M6-92q10 1 14 6l-8 46H0z" fill="#3b3a50" />
      <path d="M12-82l28 8 4-9-28-12zM-12-84l-20 16 6 8 20-12z" fill="#454459" />
      <circle cx="14" cy="-104" r="13" fill="#4b4a63" />
      <path d="M16-112h11v14q-8 3-11-2z" fill="#c98d6b" />
      <path d="M17-107h11v5H17z" fill="#15101c" />
      <g transform="rotate(-18 48 -84)">
        <rect x="36" y="-94" width="26" height="14" rx="2" fill="#8fe0c8" />
        <circle cx="49" cy="-87" r="4" fill="#2f7a68" />
      </g>
    </g>
  );
}
