const BIKES = [130, 222];

export function Desert() {
  return (
    <>
      <circle cx="210" cy="70" r="34" fill="#ffd98a" />
      <path d="M0 132h70l10-44h60l8 44h140l12-60h52l10 60h78v40H0z" fill="#8a3230" />
      <path d="M0 150h440v20H0z" fill="#5a2338" />
      {BIKES.map(x => (
        <g key={x} fill="none" stroke="#1c0c1a" strokeWidth="5">
          <circle cx={x} cy="154" r="12" />
          <circle cx={x + 52} cy="154" r="12" />
          <path d={`M${x} 154l16-18h22l14 18M${x + 38} 136l-6-16h-10M${x + 6} 134h16`} />
          <path d={`M${x + 16} 138h20v10h-20z`} fill="#d9591c" stroke="none" />
        </g>
      ))}
    </>
  );
}
