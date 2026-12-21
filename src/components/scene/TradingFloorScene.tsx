import { Hero } from './Hero';
import './StreetScene.css';
import { LEFT, WIDE } from './street';

const BOARDS = Array.from({ length: 16 }, (_, i) => LEFT + 60 + i * 300);
const DESKS = Array.from({ length: 24 }, (_, i) => LEFT + i * 200);
const TICKER = [18, 8, 26, 12, 20, 9, 24, 14, 10, 22];

/** Big boards, long desks and a lot of phones. */
export function TradingFloorScene() {
  return (
    <svg className="street-scene" viewBox="0 30 1200 330" aria-hidden="true">
      <rect x={LEFT} width={WIDE} height="360" fill="#12303a" />
      <path d={`M${LEFT} 60h${WIDE}`} stroke="#1c4652" strokeWidth="70" />
      {BOARDS.map((x, b) => (
        <g key={x}>
          <rect x={x} y="104" width="240" height="104" rx="6" fill="#0a1a20" />
          <path d={`M${x + 14} ${176 - (b * 7) % 20}l34-${16 + (b * 5) % 18} 30 12 36-${20 + (b * 11) % 16} 34 ${24 + (b * 3) % 14} 30-${28 + (b * 7) % 10} 44 8`} fill="none" stroke={b % 3 ? '#8fe0c8' : '#ff6f4e'} strokeWidth="4" />
          {TICKER.map((w, i) => <rect key={i} x={x + 14 + i * 21} y="192" width={w * 0.7} height="5" fill={(i + b) % 3 ? '#8fe0c8' : '#ff9d9d'} opacity=".7" />)}
        </g>
      ))}
      <rect x={LEFT} y="268" width={WIDE} height="92" fill="#1b3f49" />
      {DESKS.map((x, i) => (
        <g key={x}>
          <path d={`M${x} 300h176v60H${x}z`} fill="#7a4a2f" />
          <path d={`M${x - 6} 292h188v12H${x - 6}z`} fill="#96613f" />
          {i !== 11 && i !== 12 && <path d={`M${x + 24} 292v-30h44v30zM${x + 104} 292v-24h38v24z`} fill="#0a1a20" />}
          {i !== 11 && i !== 12 && <path d={`M${x + 30} 284l10-10 10 6 12-12M${x + 110} 284l12-8 14 2`} fill="none" stroke="#8fe0c8" strokeWidth="3" />}
        </g>
      ))}
      <Hero x={600} y={372} fullness={0} scale={1.45} />
      <path d="M430 292h340v68H430z" fill="#7a4a2f" />
      <path d="M422 284h356v12H422z" fill="#96613f" />
      <path d="M470 284v-14q20-12 40 0v14zM476 268h28" fill="#c8321f" stroke="#c8321f" strokeWidth="6" />
      <path d="M700 284v-34h48v34z" fill="#0a1a20" />
      <path d="M706 276l12-14 10 8 14-14" fill="none" stroke="#8fe0c8" strokeWidth="3" />
    </svg>
  );
}
