const PINES = [108, 142, 268, 304];

export function Cabin() {
  return (
    <>
      <path d="M0 110l80-50 70 34 90-56 90 60 110-40v112H0z" fill="#2d4148" />
      {PINES.map((x, i) => <path key={x} d={`M${x} ${40 + (i % 2) * 18}l26 60h-14l20 34h-26v34h-12v-34h-26l20-34h-14z`} fill="#16292a" />)}
      <path d="M168 168v-50h78v50z" fill="#5a3a2a" />
      <path d="M158 120l49-34 49 34z" fill="#3a241a" />
      <path d="M168 132h78M168 146h78M168 160h78" stroke="#3a241a" strokeWidth="3" />
      <path d="M180 126h20v16h-20z" fill="#b8f06a" />
      <path d="M214 130h20v38h-20z" fill="#1c0c1a" />
      <path d="M190 84q-10-14 2-24t-2-26" fill="none" stroke="#b8f06a" strokeWidth="6" opacity=".45" />
    </>
  );
}
