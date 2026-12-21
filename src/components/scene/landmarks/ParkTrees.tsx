const TREES = [360, 450, 560, 700, 800, 880];

export function ParkTrees() {
  return (
    <>
      {TREES.map((x, i) => (
        <g key={x}>
          <path d={`M${x} 290v-80`} stroke="#2b1624" strokeWidth="10" />
          <circle cx={x} cy={180 - (i % 2) * 22} r="46" fill="#17454a" />
          <circle cx={x - 26} cy="204" r="32" fill="#123a42" />
          <circle cx={x + 24} cy="200" r="34" fill="#1f5a57" />
        </g>
      ))}
      <path d="M590 290q60-74 120 0z" fill="#8b6a63" />
      <path d="M618 290q32-46 64 0z" fill="#122f3b" />
    </>
  );
}
