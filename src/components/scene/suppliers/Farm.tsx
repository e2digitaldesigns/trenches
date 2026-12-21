const ROWS = [112, 144, 176, 208, 240, 272];

export function Farm() {
  return (
    <>
      <circle cx="170" cy="60" r="22" fill="#ffd98a" />
      <path d="M0 116q90-50 190-20t250-10v84H0z" fill="#3f6b4a" />
      <path d="M0 92q120-24 230-6t210-14v16q-110 6-210 10T0 104z" fill="#d3c6e8" opacity=".4" />
      <path d="M0 146h440v24H0z" fill="#4a2f22" />
      {ROWS.map(x => <path key={x} d={`M${x} 154v-22M${x} 146l-12-14M${x} 146l12-14M${x} 138l-9-14M${x} 138l9-14M${x} 132v-14`} stroke="#8fd06a" strokeWidth="5" strokeLinecap="round" />)}
    </>
  );
}
