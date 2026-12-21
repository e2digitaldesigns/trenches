export function StreetLamp() {
  return (
    <>
      <linearGradient id="lamp-beam" x2="0" y2="1">
        <stop stopColor="#ffe2ad" stopOpacity=".5" />
        <stop offset="1" stopColor="#ffe2ad" stopOpacity="0" />
      </linearGradient>
      <path d="M722 172L640 340h170z" fill="url(#lamp-beam)" />
      <path d="M770 340V176q0-14-14-14h-34" fill="none" stroke="#120710" strokeWidth="7" />
      <path d="M706 160h32l6 13h-44z" fill="#120710" />
    </>
  );
}
