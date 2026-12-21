import type { ReactNode } from 'react';
import { Hero } from './Hero';

interface Props {
  background: string;
  heroX: number;
  /** Light behind the characters. */
  lights: ReactNode;
  children: ReactNode;
}

export function EncounterStage({ background, heroX, lights, children }: Props) {
  return (
    <svg viewBox="0 0 440 190" aria-hidden="true">
      <rect width="440" height="190" fill={background} />
      {lights}
      <rect y="168" width="440" height="22" fill="#1c0c1a" />
      <Hero x={heroX} y={174} fullness={0.6} scale={0.95} />
      {children}
    </svg>
  );
}
