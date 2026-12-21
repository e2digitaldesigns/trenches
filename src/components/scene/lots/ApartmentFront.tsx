const WINDOWS = [148, 186, 236, 274].flatMap((x, i) => [38, 74, 110].map((y, j) => ({ x, y, lit: (i + j * 3) % 4 > 0 })));

export function ApartmentFront() {
  return (
    <>
      <rect x="130" y="22" width="180" height="146" fill="#743240" />
      <rect x="122" y="14" width="196" height="12" fill="#8f4550" />
      {WINDOWS.map(({ x, y, lit }) => <rect key={`${x},${y}`} x={x} y={y} width="20" height="24" fill={lit ? '#ffce93' : '#3a1730'} />)}
      <path d="M200 168v-26h40v26z" fill="#241019" />
      <path d="M190 142h60l-8-10h-44z" fill="#2f8f8b" />
    </>
  );
}
