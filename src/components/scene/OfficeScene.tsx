import { Hero } from './Hero';
import './OfficeScene.css';
import { Skyline } from './Skyline';
import { LEFT, WIDE } from './street';

/** The street scene's skyline, seen from the other side of the glass. */
export function OfficeScene() {
  return (
    <svg className="street-scene" viewBox="0 30 1200 330" aria-hidden="true">
      <linearGradient id="office-sky" x2="0" y2="1"><stop stopColor="#1a1446" /><stop offset="1" stopColor="#d9658a" /></linearGradient>
      <rect x={LEFT} width={WIDE} height="360" fill="url(#office-sky)" />
      <circle cx="930" cy="90" r="30" fill="#ffe9c9" />
      <g opacity=".5"><Skyline seed={321} low={60} high={170} color="#241a4d" /></g>
      <Skyline seed={654} low={30} high={110} color="#2c1539" light="#ffc98a" />
      <path className="window-frame" d={`M${LEFT} 262h${WIDE}`} />
      {Array.from({ length: 21 }, (_, i) => <path key={i} className="window-frame" d={`M${LEFT + i * 240} 0v270`} />)}
      <rect x={LEFT} y="268" width={WIDE} height="92" fill="#43202b" />
      <rect x={LEFT} y="268" width={WIDE} height="8" fill="#6b3a45" />
      <Hero x={600} y={372} fullness={0} scale={1.45} />
      <path d="M420 292h360l18 68H402z" fill="#7a4a2f" />
      <path d="M412 284h376v12H412z" fill="#96613f" />
      <path d="M470 284v-10h44v10zM476 274v-7h32v7z" fill="#fbeedb" />
      <path d="M686 284v-30M668 256q18-24 40 0z" fill="#2f8f8b" stroke="#2f8f8b" strokeWidth="5" />
      <path d="M560 284l4-12h40l4 12z" fill="#241019" />
    </svg>
  );
}
