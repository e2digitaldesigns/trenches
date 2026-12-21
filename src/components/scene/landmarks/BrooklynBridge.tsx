import { LEFT, WIDE } from '../street';

/** Height of the main cable above any point on the deck. */
function cableY(x: number): number {
  if (x < 440) return 230 - (x - 330) * 1.1;
  if (x > 760) return 109 + (x - 760) * 1.1;
  return 214 - (x - 600) ** 2 / 244;
}

const HANGERS = Array.from({ length: 31 }, (_, i) => 330 + i * 18).map(x => `M${x} ${cableY(x)}V236`).join('');

export function BrooklynBridge() {
  return (
    <>
      <path d="M200 330L440 109Q600 320 760 109L1000 330" fill="none" stroke="#c98a76" strokeWidth="4" />
      <path d={HANGERS} stroke="#c98a76" strokeWidth="1.5" />
      {[415, 735].map(x => (
        <g key={x}>
          <path d={`M${x} 290V92h50v198h-11V140q-14-22-28 0v150z`} fill="#7a4247" />
          <rect x={x - 5} y="86" width="60" height="9" fill="#96565a" />
        </g>
      ))}
      <rect x={LEFT} y="234" width={WIDE} height="9" fill="#96565a" />
    </>
  );
}
