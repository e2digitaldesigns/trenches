import type { LotType } from '../../game/types';

const SHAPES: Record<LotType, string> = {
  laundromat: 'M4 22V9l2-4h12l2 4v13zM12 11a4.5 4.5 0 1 0 .01 0z',
  nightclub: 'M10 3v11.2a4 4 0 1 0 2 3.5V8.5l7-1.7V3z',
  apartments: 'M4 22V3h11v5h5v14zM7 6v2h2V6zM11 6v2h2V6zM7 11v2h2v-2zM11 11v2h2v-2zM7 16v2h2v-2zM11 16v2h2v-2zM16 12v2h2v-2zM16 17v2h2v-2z',
  builder: 'M6 22V8H2V5h4V2h3v3h13v3h-4v4h-3V8H9v14z',
};

interface Props {
  type: LotType;
}

export function BuildingIcon({ type }: Props) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={SHAPES[type]} fill="currentColor" /></svg>;
}
