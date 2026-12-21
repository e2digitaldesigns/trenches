import { EncounterStage } from './EncounterStage';

const lights = (
  <>
    <rect y="36" width="440" height="62" fill="#ffe2ad" opacity=".25" />
    <path d="M100 36v62M220 36v62M340 36v62" stroke="#8f8892" strokeWidth="10" />
    <rect y="128" width="440" height="12" fill="#d9591c" />
    <rect y="140" width="440" height="28" fill="#6d6472" />
  </>
);

export function FoundBagScene() {
  return (
    <EncounterStage background="#a79fa8" heroX={110} lights={lights}>
      <g transform="translate(300 176)">
        <ellipse rx="62" ry="6" fill="#0007" />
        <path d="M-26-46q26-40 52 0" fill="none" stroke="#4a3022" strokeWidth="6" />
        <path d="M-56-34q4-14 18-14h76q14 0 18 14l-4 32h-104z" fill="#8a6a45" />
        <path d="M20-48h18q14 0 18 14l-4 32H24z" fill="#6f5335" />
        <path d="M-42-42q42 14 84 0" fill="none" stroke="#3a2618" strokeWidth="4" />
        <path d="M-22-50l12-14 16 8 12-8 8 14q-24 8-48 0z" fill="#fbeedb" />
        <path d="M-10-64l16 8 2 8-18-2z" fill="#d3b3a8" />
      </g>
    </EncounterStage>
  );
}
