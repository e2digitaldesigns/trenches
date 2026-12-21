const WINDOWS = [774, 802, 830, 858].flatMap(x => [118, 150, 182].map(y => ({ x, y })));

export function Hospital() {
  return (
    <>
      <rect x="764" y="104" width="150" height="186" fill="#cdbfc4" />
      <rect x="884" y="104" width="30" height="186" fill="#a3939f" />
      <rect x="758" y="97" width="162" height="9" fill="#efe3dc" />
      {WINDOWS.map(({ x, y }) => <rect key={`${x},${y}`} x={x} y={y} width="18" height="20" fill={(x + y) % 5 ? '#ffe2ad' : '#6f7fa0'} />)}
      <rect x="800" y="112" width="50" height="64" fill="#cdbfc4" />
      <rect x="800" y="118" width="50" height="49" rx="5" fill="#2f62c9" />
      <path d="M814 128v29M836 128v29M814 142h22" stroke="#fff" strokeWidth="7" />
    </>
  );
}
