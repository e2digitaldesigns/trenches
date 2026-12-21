const POST_TOPS = [205, 168, 152, 166, 196, 224, 246, 262, 276];

export function RollerCoaster() {
  return (
    <>
      <path d="M330 290Q400 90 470 210T590 290" fill="none" stroke="#ffc2a0" strokeWidth="5" />
      <path d={POST_TOPS.map((y, i) => `M${360 + i * 24} 290V${y}`).join('')} stroke="#7d3b5e" strokeWidth="4" />
    </>
  );
}
