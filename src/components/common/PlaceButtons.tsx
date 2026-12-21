import { onWall } from '../../game/wall/stocks';
import { useGame } from '../../state/useGame';
import type { View } from '../../state/view';
import './PlaceButtons.css';

const LABELS: Record<View, string> = { office: 'The office', wall: 'Wall Street', street: 'The street' };

interface Props {
  here: View;
  onGo: (view: View) => void;
}

/** Moves between the places you've earned. It doesn't take any time. */
export function PlaceButtons({ here, onGo }: Props) {
  const { state } = useGame();
  const places = (Object.keys(LABELS) as View[]).filter(view => view !== here && (view !== 'wall' || onWall(state)));
  return <div className="places">{places.map(view => <button key={view} onClick={() => onGo(view)}>{LABELS[view]}</button>)}</div>;
}
